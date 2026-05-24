import {Component} from '@angular/core';
import {Router} from '@angular/router';
import {AppUiService} from '../../_services/app-ui.service';
import {TokenStorageService} from '../../_services/token-storage.service';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
})
export class AdminLayoutComponent {
  constructor(
    private router: Router,
    private tokenStorage: TokenStorageService,
    readonly appUi: AppUiService,
  ) {
  }

  get navItems() {
    const nav = this.appUi.ui.layout.admin.nav;
    return [
      {label: nav.dashboard, path: '/admin/dashboard', icon: 'chart'},
      {label: nav.shops, path: '/admin/shops', icon: 'store'},
      {label: nav.users, path: '/admin/users', icon: 'users'},
      {label: nav.settings, path: '/admin/settings', icon: 'settings'},
    ];
  }

  isActive(path: string): boolean {
    return this.router.url === path || this.router.url.startsWith(path + '/');
  }

  logout(): void {
    this.tokenStorage.signOut();
    this.router.navigate(['/login']);
  }
}
