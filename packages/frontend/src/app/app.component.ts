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

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'AxioShop';
  isAdminRoute = false;
  isShopRoute = false;
  isShopStorefront = false;
  isDirectory = false;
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
    this.isShopStorefront = url.startsWith('/s/');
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

  get homePath(): string[] {
    if (this.isAdmin) {
      return ['/admin/dashboard'];
    }
    if (this.isShop) {
      return ['/shop/dashboard'];
    }
    if (this.shopContext.slug) {
      return this.shopContext.link();
    }
    return ['/'];
  }

  logout() {
    this.tokenStorageService.signOut();
    const slug = this.shopContext.slug;
    this.router.navigate(slug ? this.shopContext.link() : ['/']);
  }
}
