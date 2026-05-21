import {Component} from '@angular/core';
import {Router} from '@angular/router';
import {TokenStorageService} from './_services/token-storage.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'AxioShop';

  constructor(
    private router: Router,
    private tokenStorageService: TokenStorageService
  ) {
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
      return '/admin/home';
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
