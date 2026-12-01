import { Component, computed, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, ActivatedRoute } from '@angular/router';
import { ShopStateService } from '../../services/shop-state.service';

@Component({
  selector: 'app-shop-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shop-layout.html',
  styleUrl: './shop-layout.scss'
})
export class ShopLayoutComponent {
  private shopState = inject(ShopStateService);
  private route = inject(ActivatedRoute);

  shopInfo = this.shopState.shopInfo;
  slug = this.route.snapshot.paramMap.get('slug') ?? '';
  // senza logo: le iniziali della stamperia nel colore scelto
  sigla = computed(() => (this.shopInfo()?.shop_nome || '').split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase());
}
