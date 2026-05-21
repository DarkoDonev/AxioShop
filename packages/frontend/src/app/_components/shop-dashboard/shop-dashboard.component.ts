import {Component, OnInit} from '@angular/core';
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

  quickActions = [
    {title: 'Manage catalog', description: 'Categories and products', link: '/shop/catalog', icon: 'box'},
    {title: 'View orders', description: 'Process customer orders', link: '/shop/orders', icon: 'orders'},
    {title: 'Your settings', description: 'Profile and password', link: '/shop/settings', icon: 'settings'},
  ];

  constructor(
    private shopService: ShopService,
    private tokenStorage: TokenStorageService,
  ) {
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  get shopName(): string {
    const user = this.tokenStorage.getUser();
    return user?.name || 'Shop';
  }

  get greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good morning';
    }
    if (hour < 18) {
      return 'Good afternoon';
    }
    return 'Good evening';
  }

  get statCards(): StatCard[] {
    if (!this.stats) {
      return [];
    }

    return [
      {
        label: 'Total sales',
        value: this.formatCurrency(this.stats.totalSales),
        icon: 'sales',
        accent: 'from-emerald-500 to-teal-600',
        hint: 'Revenue from all non-cancelled orders',
        link: '/shop/orders',
      },
      {
        label: 'Realized revenue',
        value: this.formatCurrency(this.stats.realizedRevenue),
        icon: 'profit',
        accent: 'from-violet-500 to-brand-600',
        hint: 'Delivered orders only',
        link: '/shop/orders',
      },
      {
        label: 'Catalog value',
        value: this.formatCurrency(this.stats.catalogValue),
        icon: 'catalog',
        accent: 'from-amber-500 to-orange-600',
        hint: 'Sum of your product list prices',
        link: '/shop/catalog',
      },
      {
        label: 'Products',
        value: `${this.stats.activeProducts ?? 0} / ${this.stats.totalProducts ?? 0}`,
        icon: 'box',
        accent: 'from-sky-500 to-blue-600',
        hint: 'Active / total in catalog',
        link: '/shop/catalog',
      },
      {
        label: 'Categories',
        value: this.stats.totalCategories,
        icon: 'folder',
        accent: 'from-rose-500 to-pink-600',
        hint: 'Product groupings',
        link: '/shop/catalog',
      },
      {
        label: 'Pending orders',
        value: this.stats.pendingOrders,
        icon: 'orders',
        accent: 'from-slate-500 to-zinc-600',
        hint: 'Awaiting your action',
        link: '/shop/orders',
      },
    ];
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
        this.error = err?.error?.message || 'Failed to load dashboard.';
        this.isLoading = false;
      },
    });
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value ?? 0);
  }
}
