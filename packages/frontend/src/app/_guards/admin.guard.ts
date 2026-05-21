import {Injectable} from '@angular/core';
import {
  Router,
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';

import {TokenStorageService} from '../_services/token-storage.service';

@Injectable({providedIn: 'root'})
export class AdminGuard implements CanActivate {
  constructor(
    private router: Router,
    private tokenStorageService: TokenStorageService
  ) {
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    if (this.tokenStorageService.hasRole('admin')) {
      return true;
    }

    this.router.navigate(['/login'], {
      queryParams: { redirectURL: state.url },
    });
    return false;
  }
}
