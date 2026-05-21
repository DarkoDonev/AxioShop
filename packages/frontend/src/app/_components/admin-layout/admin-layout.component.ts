import {Component} from '@angular/core';
import {Router} from '@angular/router';
import {TokenStorageService} from '../../_services/token-storage.service';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
})
export class AdminLayoutComponent {
  navItems = [
    {label: 'Dashboard', path: '/admin/dashboard', icon: 'chart'},
    {label: 'Users', path: '/admin/users', icon: 'users'},
    {label: 'Settings', path: '/admin/settings', icon: 'settings'},
  ];

  constructor(
    private router: Router,
    private tokenStorage: TokenStorageService,
  ) {
  }

  isActive(path: string): boolean {
    return this.router.url === path || this.router.url.startsWith(path + '/');
  }

  logout(): void {
    this.tokenStorage.signOut();
    this.router.navigate(['/login']);
  }
}
