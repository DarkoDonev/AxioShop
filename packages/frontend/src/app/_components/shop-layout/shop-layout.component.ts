import {Component} from '@angular/core';
import {Router} from '@angular/router';
import {TokenStorageService} from '../../_services/token-storage.service';

@Component({
  selector: 'app-shop-layout',
  templateUrl: './shop-layout.component.html',
})
export class ShopLayoutComponent {
  navItems = [
    {label: 'Dashboard', path: '/shop/dashboard'},
    {label: 'Catalog', path: '/shop/catalog'},
    {label: 'Orders', path: '/shop/orders'},
    {label: 'Settings', path: '/shop/settings'},
  ];

  constructor(
    private router: Router,
    private tokenStorage: TokenStorageService,
  ) {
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
