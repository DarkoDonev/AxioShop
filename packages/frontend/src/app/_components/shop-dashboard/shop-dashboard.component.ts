import {Component, OnInit} from '@angular/core';
import {AppUiService} from '../../_services/app-ui.service';
import {ShopService} from '../../_services/shop.service';
import {TokenStorageService} from '../../_services/token-storage.service';
import {ShopStatsResponse} from '@shared/api/ShopController-types';

interface StatCard {
  label: string;
  value: string | number;
  icon: string;
  accent: string;
  hint: string;
  link?: string;
}

@Component({
  selector: 'app-shop-dashboard',
  templateUrl: './shop-dashboard.component.html',
})
export class ShopDashboardComponent implements OnInit {
  stats: ShopStatsResponse | null = null;
  isLoading = true;
  error = '';

  constructor(
    private shopService: ShopService,
    private tokenStorage: TokenStorageService,
    readonly appUi: AppUiService,
  ) {
  }

  get quickActions() {
    return this.appUi.ui.shop.dashboard.quickActions.map((action, index) => ({
      ...action,
      link: ['/shop/catalog', '/shop/orders', '/shop/settings'][index],
      icon: ['box', 'orders', 'settings'][index],
    }));
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  get shopName(): string {
    const user = this.tokenStorage.getUser();
    return user?.name || this.appUi.ui.shop.dashboard.defaultName;
  }

  get greeting(): string {
    const hour = new Date().getHours();
    const d = this.appUi.ui.shop.dashboard;
    if (hour < 12) {
      return d.greetingMorning;
    }
    if (hour < 18) {
      return d.greetingAfternoon;
    }
    return d.greetingEvening;
  }

  get statCards(): StatCard[] {
    if (!this.stats) {
      return [];
    }

    const s = this.appUi.ui.shop.dashboard.stats;
    return [
      {
        label: s.totalSales,
        value: this.appUi.formatMoney(this.stats.totalSales),
        icon: 'sales',
        accent: 'from-emerald-500 to-teal-600',
        hint: s.totalSalesHint,
        link: '/shop/orders',
      },
      {
        label: s.realizedRevenue,
        value: this.appUi.formatMoney(this.stats.realizedRevenue),
        icon: 'profit',
        accent: 'from-violet-500 to-brand-600',
        hint: s.realizedRevenueHint,
        link: '/shop/orders',
      },
      {
        label: s.catalogValue,
        value: this.appUi.formatMoney(this.stats.catalogValue),
        icon: 'catalog',
        accent: 'from-amber-500 to-orange-600',
        hint: s.catalogValueHint,
        link: '/shop/catalog',
      },
      {
        label: s.products,
        value: `${this.stats.activeProducts ?? 0} / ${this.stats.totalProducts ?? 0}`,
        icon: 'box',
        accent: 'from-sky-500 to-blue-600',
        hint: s.productsHint,
        link: '/shop/catalog',
      },
      {
        label: s.categories,
        value: this.stats.totalCategories,
        icon: 'folder',
        accent: 'from-rose-500 to-pink-600',
        hint: s.categoriesHint,
        link: '/shop/catalog',
      },
      {
        label: s.ordersToShip,
        value: this.stats.ordersToShip,
        icon: 'orders',
        accent: 'from-orange-500 to-amber-600',
        hint: s.ordersToShipHint,
        link: '/shop/orders',
      },
      {
        label: s.ordersInTransit,
        value: this.stats.ordersInTransit,
        icon: 'orders',
        accent: 'from-violet-500 to-purple-600',
        hint: s.ordersInTransitHint,
        link: '/shop/orders',
      },
      {
        label: s.pendingOrders,
        value: this.stats.pendingOrders,
        icon: 'orders',
        accent: 'from-slate-500 to-zinc-600',
        hint: s.pendingOrdersHint,
        link: '/shop/orders',
      },
    ];
  }

  get fulfillmentAlertTitle(): string {
    const count = this.stats?.ordersToShip ?? 0;
    return this.appUi.ui.shop.dashboard.fulfillmentAlertTitle.replace('{count}', String(count));
  }

  loadDashboard(): void {
    this.isLoading = true;
    this.error = '';
    this.shopService.getStats().subscribe({
      next: stats => {
        this.stats = stats;
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.dashboard.loadFailed;
        this.isLoading = false;
      },
    });
  }

  formatCurrency(value: number): string {
    return this.appUi.formatMoney(value);
  }
}
