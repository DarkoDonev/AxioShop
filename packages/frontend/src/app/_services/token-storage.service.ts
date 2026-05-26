import {Injectable} from '@angular/core';
import {UserRoleName} from '@shared/data/user-roles';
import {readShopIdFromJwt} from '../_utils/jwt-shop';

const TOKEN_KEY = 'auth-token';
const USER_KEY = 'auth-user';
const REFRESH_TOKEN_KEY = 'refresh-token';
const SHOP_SLUG_KEY = 'shop-slug';

@Injectable({
  providedIn: 'root',
})
export class TokenStorageService {
  constructor() {
  }

  signOut(): void {
    window.localStorage.clear();
  }

  saveShopSlug(slug: string): void {
    window.localStorage.setItem(SHOP_SLUG_KEY, slug);
  }

  getShopSlug(): string | undefined {
    const slug = window.localStorage.getItem(SHOP_SLUG_KEY);
    return slug || undefined;
  }

  public saveToken(token: string): void {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.setItem(TOKEN_KEY, token);
  }

  public getToken(): string | undefined {
    let token = window.localStorage.getItem(TOKEN_KEY);
    if (!!token) {
      return token;
    } else {
      return undefined;
    }
  }

  public getTokenShopId(): number | null {
    return readShopIdFromJwt(this.getToken());
  }

  public saveUser(user: any): void {
    window.localStorage.removeItem(USER_KEY);
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  public getUser(): any {
    try {
      const user = window.localStorage.getItem(USER_KEY);
      if (user) {
        return JSON.parse(user);
      }
      return {};
    } catch {
      return {};
    }
  }

  public getRole(): any {
    try {
      const user = window.localStorage.getItem(USER_KEY);
      if (user) {
        return this.normalizeRole(JSON.parse(user).roles?.[0]);
      }
      return {};
    } catch {
      return {};
    }
  }

  public isLoggedIn(): boolean {
    return !!this.getToken() || this.getRoles().length > 0;
  }

  public getRoles(): UserRoleName[] {
    try {
      const user = window.localStorage.getItem(USER_KEY);
      if (!user) {
        return [];
      }

      const roles = JSON.parse(user).roles || [];
      return roles
        .map((role: unknown) => this.normalizeRole(role))
        .filter((role: UserRoleName | undefined): role is UserRoleName => !!role);
    } catch {
      return [];
    }
  }

  public hasRole(role: UserRoleName): boolean {
    return this.getRoles().includes(role);
  }

  private normalizeRole(role: unknown): UserRoleName | undefined {
    if (typeof role === 'string') {
      return this.toRoleName(role);
    }

    if (role && typeof role === 'object' && 'name' in role) {
      return this.toRoleName((role as {name: unknown}).name);
    }

    return undefined;
  }

  private toRoleName(role: unknown): UserRoleName | undefined {
    if (role === 'admin' || role === 'shop' || role === 'customer') {
      return role;
    }

    return undefined;
  }

  public checkPartOfOrganization(): any {
    try {
      const user = window.localStorage.getItem(USER_KEY);
      if (user) {
        let roles = JSON.parse(user).roles;
        for (let roleId in roles) {
          if (roles[roleId] == 'ROLE_ORGANIZATION') {
            return true;
          }
        }
        return false;
      }
      return {};
    } catch {
      return {};
    }
  }

  updateActiveStatus(): any {
    const userString = window.localStorage.getItem(USER_KEY);
    if (userString) {
      let user = JSON.parse(userString);
      user.active = 1;
      window.localStorage.removeItem(USER_KEY);
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  }

  saveRefreshToken(refreshToken: string) {
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  getRefreshToken() {
    return window.localStorage.getItem(REFRESH_TOKEN_KEY);
  }
}
