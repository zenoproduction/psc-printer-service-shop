import { Component, computed, input } from '@angular/core';

// Il prodotto disegnato in proporzione reale sul "piano", con i crocini di taglio.
// Senza misure usa un rettangolo neutro; con la foto la mette dentro il foglio.
@Component({
  selector: 'app-campione',
  standalone: true,
  template: `
    <div class="v-campione" [style.min-height.px]="altezzaRiquadro()">
      <div class="v-campione__foglio" [style.width.px]="dimensioni().l" [style.height.px]="dimensioni().a">
        @if (immagine()) {
          <img [src]="immagine()" [alt]="nome()" loading="lazy">
        } @else {
          <span class="v-campione__iniziale" aria-hidden="true">{{ iniziali() }}</span>
        }
        <span class="v-crocini" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      </div>
      @if (mostraMisura() && base() && altezza()) {
        <span class="v-campione__misura">{{ misura() }}</span>
      }
    </div>
  `,
})
export class CampioneComponent {
  nome = input<string>('');
  immagine = input<string | null>(null);
  base = input<number | null>(null);      // cm
  altezza = input<number | null>(null);   // cm
  lato = input<number>(150);              // lato massimo del disegno in px
  altezzaRiquadro = input<number>(220);
  mostraMisura = input<boolean>(false);

  dimensioni = computed(() => {
    const b = Number(this.base()) || 4, h = Number(this.altezza()) || 3;
    const max = this.lato();
    const k = max / Math.max(b, h);
    return { l: Math.round(b * k), a: Math.round(h * k) };
  });

  iniziali = computed(() => (this.nome() || '').split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase());

  misura = computed(() => {
    const f = (v: number) => Number(v).toLocaleString('it-IT', { maximumFractionDigits: 1 });
    return `${f(this.base()!)} × ${f(this.altezza()!)} cm`;
  });
}
