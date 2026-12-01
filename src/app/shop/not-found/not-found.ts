import { Component } from '@angular/core';

// shop.pscprint.com senza indirizzo di stamperia, o con un indirizzo che non esiste
@Component({
  selector: 'app-not-found',
  standalone: true,
  template: `
    <main class="nf">
      <div class="nf__foglio" aria-hidden="true"><span class="v-crocini"><i></i><i></i><i></i><i></i></span></div>
      <h1 class="v-h2">Questa vetrina non esiste</h1>
      <p class="v-muto">Ogni stamperia ha il suo indirizzo, per esempio <strong>shop.pscprint.com/nome-stamperia</strong>.
        Controlla il link che ti hanno mandato o chiedilo alla tua stamperia.</p>
    </main>
  `,
  styles: [`
    .nf { min-height: 100vh; display: grid; place-content: center; justify-items: center; gap: 14px; text-align: center; padding: 24px; max-width: 520px; margin: 0 auto; }
    .nf p { margin: 0; }
    .nf__foglio { position: relative; width: 110px; height: 74px; background: var(--carta); box-shadow: 0 6px 18px rgba(26,29,33,.08); margin-bottom: 18px; }
  `]
})
export class NotFoundComponent {}
