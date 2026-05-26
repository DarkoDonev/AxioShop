import {Injectable} from '@angular/core';
import {CanActivate, Router} from '@angular/router';
import {environment} from 'src/environments/environment';
import {TokenStorageService} from '../_services/token-storage.service';

@Injectable({providedIn: 'root'})
export class PublicHomeGuard implements CanActivate {
  constructor(
    private router: Router,
    private tokenStorage: TokenStorageService,
  ) {
  }

  canActivate(): boolean {
    if (this.tokenStorage.hasRole('admin')) {
      return true;
    }

    if (this.tokenStorage.hasRole('shop')) {
      void this.router.navigate(['/shop/dashboard']);
      return false;
    }

    const slug = this.tokenStorage.getShopSlug() ?? environment.defaultShopSlug;
    void this.router.navigate([slug], {replaceUrl: true});
    return false;
  }
}
