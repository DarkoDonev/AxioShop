import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot} from '@angular/router';
import {UserRoleName} from '@shared/data/user-roles';
import {TokenStorageService} from '../_services/token-storage.service';

@Injectable({providedIn: 'root'})
export class RoleGuard implements CanActivate {
  constructor(
    private router: Router,
    private tokenStorageService: TokenStorageService
  ) {
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const allowedRoles = route.data['roles'] as UserRoleName[] | undefined;

    if (!this.tokenStorageService.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: {redirectURL: state.url},
      });
      return false;
    }

    if (!allowedRoles?.length || allowedRoles.some(role => this.tokenStorageService.hasRole(role))) {
      return true;
    }

    this.router.navigate([this.getHomePath()]);
    return false;
  }

  private getHomePath() {
    if (this.tokenStorageService.hasRole('admin')) {
      return '/admin/dashboard';
    }
    if (this.tokenStorageService.hasRole('shop')) {
      return '/shop/dashboard';
    }
    return '/';
  }
}

