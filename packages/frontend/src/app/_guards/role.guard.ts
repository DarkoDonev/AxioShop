import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot} from '@angular/router';
import {UserRoleName} from '@shared/data/user-roles';
import {TokenStorageService} from '../_services/token-storage.service';

@Injectable({providedIn: 'root'})
export class RoleGuard implements CanActivate {
  constructor(
    private router: Router,
    private tokenStorageService: TokenStorageService,
  ) {
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const allowedRoles = route.data['roles'] as UserRoleName[] | undefined;

    if (!this.tokenStorageService.isLoggedIn()) {
      const shopSlug = this.findShopSlug(route);
      if (shopSlug) {
        this.router.navigate(['/s', shopSlug, 'login'], {
          queryParams: {redirectURL: state.url},
        });
      } else {
        this.router.navigate(['/']);
      }
      return false;
    }

    if (!allowedRoles?.length || allowedRoles.some(role => this.tokenStorageService.hasRole(role))) {
      return true;
    }

    this.router.navigate([this.getHomePath()]);
    return false;
  }

  private findShopSlug(route: ActivatedRouteSnapshot): string | null {
    let current: ActivatedRouteSnapshot | null = route;
    while (current) {
      const slug = current.paramMap.get('shopSlug');
      if (slug) {
        return slug;
      }
      current = current.parent;
    }
    return null;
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
