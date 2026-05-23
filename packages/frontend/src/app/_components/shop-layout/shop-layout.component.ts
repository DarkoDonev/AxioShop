import {Component} from '@angular/core';
import {Router} from '@angular/router';
import {AppUiService} from '../../_services/app-ui.service';
import {TokenStorageService} from '../../_services/token-storage.service';

@Component({
  selector: 'app-shop-layout',
  templateUrl: './shop-layout.component.html',
})
export class ShopLayoutComponent {
  constructor(
    private router: Router,
    private tokenStorage: TokenStorageService,
    readonly appUi: AppUiService,
  ) {
  }

  get navItems() {
    const nav = this.appUi.ui.layout.shop.nav;
    return [
      {label: nav.dashboard, path: '/shop/dashboard'},
      {label: nav.catalog, path: '/shop/catalog'},
      {label: nav.orders, path: '/shop/orders'},
      {label: nav.settings, path: '/shop/settings'},
    ];
  }

  isActive(path: string): boolean {
    const url = this.router.url.split('?')[0];
    return url === path || url.startsWith(path + '/');
  }

  logout(): void {
    this.tokenStorage.signOut();
    this.router.navigate(['/login']);
  }
}
