import { Injectable, signal, computed } from '@angular/core';
import { ShopInfo } from '../models/shop.models';

@Injectable({ providedIn: 'root' })
export class ShopStateService {
  private _shopInfo = signal<ShopInfo | null>(null);

  readonly shopInfo = computed(() => this._shopInfo());

  setShopInfo(info: ShopInfo): void {
    this._shopInfo.set(info);
    const colore = /^#[0-9a-f]{6}$/i.test(info.shop_colore_primario || '') ? info.shop_colore_primario : '#0066cc';
    document.documentElement.style.setProperty('--shop-primary', colore);
    // testo sui pulsanti: bianco sui colori scuri, inchiostro su quelli chiari (es. giallo)
    const [r, g, b] = [1, 3, 5].map(i => parseInt(colore.slice(i, i + 2), 16) / 255)
      .map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    const luminanza = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    document.documentElement.style.setProperty('--shop-primary-testo', luminanza > 0.179 ? '#1a1d21' : '#ffffff'  /* 0,179: dove bianco e nero hanno lo stesso contrasto */);
    document.title = info.shop_nome || 'Vetrina';
  }

  clear(): void {
    this._shopInfo.set(null);
  }
}
