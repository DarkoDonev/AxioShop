import {Component, OnDestroy, OnInit} from '@angular/core';
import {NavigationEnd, Router} from '@angular/router';
import {filter, Subscription} from 'rxjs';
import {StorefrontLabels} from '@shared/data/storefront-labels';
import {AppUiService} from './_services/app-ui.service';
import {StorefrontLabelsService} from './_services/storefront-labels.service';
import {StorefrontContextService} from './_services/storefront-context.service';
import {TokenStorageService} from './_services/token-storage.service';
import {PushNotificationsService} from './_services/push-notifications.service';
import {UpdateService} from './_services/update.service';
import {AppBadgeService} from './_services/app-badge.service';
import {isReservedRootSegment, isStorefrontPath, slugFromPath, storefrontLink} from './_utils/storefront-path';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'AxioShop';
  isAdminRoute = false;
  isShopRoute = false;
  isShopStorefront = false;
  isStorefrontLanding = false;
  isDirectory = false;
  homePath: string[] = ['/'];
  storeSearchQuery = '';
  private subscriptions = new Subscription();

  constructor(
    private router: Router,
    private tokenStorageService: TokenStorageService,
    private labelsService: StorefrontLabelsService,
    private shopContext: StorefrontContextService,
    readonly appUi: AppUiService,
    private pushNotificationsService: PushNotificationsService,
    private updateService: UpdateService,
    private appBadgeService: AppBadgeService,
  ) {
    this.subscriptions.add(
      this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
        this.updateRouteFlags();
      }),
    );
    this.updateRouteFlags();
  }

  ngOnInit(): void {
    this.subscriptions.add(
      this.labelsService.locale$.subscribe(() => {
        document.documentElement.lang = 'mk';
      }),
    );

    void this.pushNotificationsService.syncWhenLoggedIn();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  private updateRouteFlags(): void {
    const url = this.router.url.split('?')[0];
    this.isAdminRoute = url.startsWith('/admin');
    this.isShopRoute = url.startsWith('/shop');
    this.isDirectory = url === '/' || url === '';
    this.isShopStorefront = isStorefrontPath(url);
    this.isStorefrontLanding = this.computeIsStorefrontLanding(url);
    this.homePath = this.computeHomePath(url);
  }

  private computeIsStorefrontLanding(url: string): boolean {
    const parts = url.split('?')[0].split('/').filter(Boolean);
    return parts.length === 1 && !isReservedRootSegment(parts[0]);
  }

  private computeHomePath(url: string): string[] {
    if (this.isAdmin) {
      return ['/admin/dashboard'];
    }
    if (this.isShop) {
      return ['/shop/dashboard'];
    }
    const slugFromUrl = slugFromPath(url);
    if (slugFromUrl) {
      return storefrontLink(slugFromUrl);
    }
    const slug = this.shopContext.slug;
    if (slug) {
      return storefrontLink(slug);
    }
    return ['/'];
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

  get showStorefrontChrome() {
    return this.isShopStorefront;
  }

  get showDirectoryLayout() {
    return this.isDirectory;
  }

  logout() {
    this.tokenStorageService.signOut();
    const slug = this.shopContext.slug;
    this.router.navigate(slug ? this.shopContext.link() : ['/']);
  }

  get hasSplitLogo(): boolean {
    return !!(this.l.brand.logoPrimary && this.l.brand.logoAccent);
  }

  onStoreSearch(event: Event): void {
    event.preventDefault();
    const q = this.storeSearchQuery.trim();
    void this.router.navigate(this.shopContext.link('store'), {queryParams: q ? {q} : {}});
  }
}
