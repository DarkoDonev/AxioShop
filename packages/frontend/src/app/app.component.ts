import {Component} from '@angular/core';
import {NavigationEnd, Router} from '@angular/router';
import {filter} from 'rxjs/operators';
import {TokenStorageService} from './_services/token-storage.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent {
  title = 'AxioShop';
  isAdminRoute = false;

  constructor(
    private router: Router,
    private tokenStorageService: TokenStorageService,
  ) {
    this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
      this.isAdminRoute = this.router.url.startsWith('/admin');
    });
    this.isAdminRoute = this.router.url.startsWith('/admin');
  }

  get isLoggedIn() {
    return this.tokenStorageService.isLoggedIn();
  }

  get isAdmin() {
    return this.tokenStorageService.hasRole('admin');
  }

  get isShop() {
    return this.tokenStorageService.hasRole('shop');
  }

  get isCustomer() {
    return this.tokenStorageService.hasRole('customer');
  }

  get homePath() {
    if (this.isAdmin) {
      return '/admin/dashboard';
    }
    if (this.isShop) {
      return '/shop/home';
    }
    return '/';
  }

  logout() {
    this.tokenStorageService.signOut();
    this.router.navigate(['/']);
  }
}
