import {Component, OnDestroy, OnInit} from '@angular/core';
import {NavigationEnd, Router} from '@angular/router';
import {filter, Subscription} from 'rxjs';
import {StorefrontLabels} from '@shared/data/storefront-labels';
import {AppUiService} from './_services/app-ui.service';
import {StorefrontLabelsService} from './_services/storefront-labels.service';
import {TokenStorageService} from './_services/token-storage.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'AxioShop';
  isAdminRoute = false;
  isShopRoute = false;
  private subscriptions = new Subscription();

  constructor(
    private router: Router,
    private tokenStorageService: TokenStorageService,
    private labelsService: StorefrontLabelsService,
    readonly appUi: AppUiService,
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
      this.labelsService.locale$.subscribe(locale => {
        document.documentElement.lang = 'mk';
      }),
    );
    if (this.showStorefrontChrome) {
      this.labelsService.loadFromStore().subscribe();
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  private updateRouteFlags(): void {
    this.isAdminRoute = this.router.url.startsWith('/admin');
    this.isShopRoute = this.router.url.startsWith('/shop');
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
    return !this.isAdmin && !this.isShop;
  }

  get homePath() {
    if (this.isAdmin) {
      return '/admin/dashboard';
    }
    if (this.isShop) {
      return '/shop/dashboard';
    }
    return '/';
  }

  logout() {
    this.tokenStorageService.signOut();
    this.router.navigate(['/']);
  }
}
