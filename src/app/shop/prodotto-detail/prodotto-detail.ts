import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ShopService } from '../../services/shop.service';
import { ShopStateService } from '../../services/shop-state.service';
import { Prodotto } from '../../models/shop.models';
import { CampioneComponent } from '../campione/campione';

type Step = 'configura' | 'contatto' | 'successo';

interface CalcoloPrezzo {
  quantita: number;
  prezzo_unitario: number;
  prezzo_totale: number;
}

@Component({
  selector: 'app-prodotto-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, CampioneComponent],
  templateUrl: './prodotto-detail.html',
  styleUrl: './prodotto-detail.scss'
})
export class ProdottoDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private shopService = inject(ShopService);
  private shopState = inject(ShopStateService);
  private fb = inject(FormBuilder);

  slug = '';
  prodottoSlug = '';
  shopInfo = this.shopState.shopInfo;

  // Stato prodotto
  prodotto = signal<Prodotto | null>(null);
  loading = signal(true);
  errore = signal(false);

  // Configuratore
  step = signal<Step>('configura');
  haConfiguratoreAttivo = signal(false);
  quantitaSuggerite = signal<number[]>([100, 250, 500, 1000, 2500, 5000]);
  quantitaSelezionata = signal<number | null>(null);
  calcoloInCorso = signal(false);
  calcoloErrore = signal(false);
  prezzoCalcolato = signal<CalcoloPrezzo | null>(null);
  fronteRetroDisponibile = signal(false);
  fronteRetro = signal(false);
  private richiestaPrezzo = 0;

  // Form contatto
  invioInCorso = signal(false);
  invioErrore = signal(false);

  form: FormGroup = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    cognome: [''],
    email: ['', [Validators.required, Validators.email]],
    telefono: [''],
    azienda: [''],
    note: ['']
  });

  ngOnInit(): void {
    this.slug = this.route.parent?.snapshot.paramMap.get('slug') ?? '';
    this.prodottoSlug = this.route.snapshot.paramMap.get('prodottoSlug') ?? '';
    this.caricaProdotto();
  }

  caricaProdotto(): void {
    this.loading.set(true);
    this.errore.set(false);
    this.shopService.getProdotto(this.slug, this.prodottoSlug).subscribe({
      next: (data) => {
        this.prodotto.set(data);
        this.loading.set(false);
        this.caricaOpzioni();
      },
      error: () => {
        this.errore.set(true);
        this.loading.set(false);
      }
    });
  }

  caricaOpzioni(): void {
    this.shopService.getOpzioniProdotto(this.slug, this.prodottoSlug).subscribe({
      next: (opzioni: any) => {
        this.haConfiguratoreAttivo.set(opzioni.ha_configuratore === true);
        if (opzioni.quantita_suggerite?.length) {
          this.quantitaSuggerite.set(opzioni.quantita_suggerite);
        }
        this.fronteRetroDisponibile.set(opzioni.fronte_retro_disponibile === true);
      },
      error: () => {
        // Fallback silenzioso: mostra form semplice senza configuratore
        this.haConfiguratoreAttivo.set(false);
      }
    });
  }

  selezionaQuantita(q: number): void {
    if (this.quantitaSelezionata() === q) return;
    this.quantitaSelezionata.set(q);
    this.ricalcola();
  }

  impostaFronteRetro(v: boolean): void {
    if (this.fronteRetro() === v) return;
    this.fronteRetro.set(v);
    this.ricalcola();
  }

  // Ogni cambio chiede il prezzo; vale solo l'ultima risposta (le scelte veloci non si sovrappongono)
  private ricalcola(): void {
    const q = this.quantitaSelezionata();
    this.calcoloErrore.set(false);
    if (!q || !this.haConfiguratoreAttivo()) { this.prezzoCalcolato.set(null); return; }
    const n = ++this.richiestaPrezzo;
    this.calcoloInCorso.set(true);
    this.shopService.calcolaPrezzo(this.slug, this.prodottoSlug, q, this.fronteRetro()).subscribe({
      next: (ris: any) => {
        if (n !== this.richiestaPrezzo) return;
        this.prezzoCalcolato.set({ quantita: ris.quantita, prezzo_unitario: ris.prezzo_unitario, prezzo_totale: ris.prezzo_totale });
        this.calcoloInCorso.set(false);
      },
      error: () => {
        if (n !== this.richiestaPrezzo) return;
        this.prezzoCalcolato.set(null);
        this.calcoloErrore.set(true);
        this.calcoloInCorso.set(false);
      }
    });
  }

  proseguiAlContatto(): void {
    if (!this.quantitaSelezionata()) return;
    this.step.set('contatto');
  }

  inviaRichiesta(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.invioInCorso.set(true);
    this.invioErrore.set(false);

    const p = this.prodotto();
    const calcolo = this.prezzoCalcolato();

    const payload = {
      ...this.form.value,
      prodotto_id: p?.id,
      prodotto_nome: p?.nome,
      quantita: this.quantitaSelezionata(),
      prezzo_totale: calcolo?.prezzo_totale ?? null,
      fronte_retro: this.fronteRetroDisponibile() && this.fronteRetro(),
    };

    this.shopService.inviaPreventivo(this.slug, payload).subscribe({
      next: () => {
        this.step.set('successo');
        this.invioInCorso.set(false);
      },
      error: () => {
        this.invioErrore.set(true);
        this.invioInCorso.set(false);
      }
    });
  }

  tornaAllaConfigurazione(): void {
    this.step.set('configura');
    this.invioErrore.set(false);
  }

  prezzoFormattato(prezzo: number | null): string {
    if (prezzo === null || prezzo === undefined) return 'Su richiesta';
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(prezzo);
  }

  // Sotto l'euro il prezzo a pezzo serve con 4 decimali, altrimenti diventa 0,01 €
  prezzoUnitarioFormattato(prezzo: number | null): string {
    if (prezzo === null || prezzo === undefined) return 'Su richiesta';
    const d = Math.abs(Number(prezzo)) < 1 ? 4 : 2;
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: d, maximumFractionDigits: d }).format(prezzo);
  }

  immagineFallback(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/placeholder-prodotto.svg';
  }
}
