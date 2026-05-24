import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AppUiService} from '../../_services/app-ui.service';
import {StoreService} from '../../_services/store.service';
import {StorefrontContextService} from '../../_services/storefront-context.service';
import {TokenStorageService} from '../../_services/token-storage.service';
import {OrderListItem} from '@shared/api/StoreController-types';
import {OrderStatus} from '@shared/db-models/IOrder';

@Component({
  selector: 'app-account',
  templateUrl: './account.component.html',
})
export class AccountComponent implements OnInit {
  orders: OrderListItem[] = [];
  ordersLoading = true;
  ordersError = '';

  constructor(
    private tokenStorageService: TokenStorageService,
    private storeService: StoreService,
    private router: Router,
    private shopContext: StorefrontContextService,
    readonly appUi: AppUiService,
  ) {
  }

  get user() {
    return this.tokenStorageService.getUser();
  }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.ordersLoading = true;
    this.ordersError = '';
    this.storeService.getMyOrders(this.shopContext.slug!).subscribe({
      next: orders => {
        this.orders = orders;
        this.ordersLoading = false;
      },
      error: err => {
        this.ordersError = err?.error?.message || this.appUi.ui.account.ordersLoadFailed;
        this.ordersLoading = false;
      },
    });
  }

  viewOrder(order: OrderListItem): void {
    this.router.navigate(this.shopContext.link('account', 'orders', String(order.id)));
  }

  formatCurrency(value: number): string {
    return this.storeService.formatPrice(value);
  }

  formatDate(value: Date | string | undefined): string {
    if (!value) {
      return '';
    }
    return new Date(value).toLocaleDateString('mk-MK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  getStatusBadgeClass(status: OrderStatus): string {
    const map: Record<OrderStatus, string> = {
      pending: 'bg-amber-100 text-amber-800',
      confirmed: 'bg-sky-100 text-sky-700',
      processing: 'bg-brand-100 text-brand-700',
      shipped: 'bg-violet-100 text-violet-700',
      delivered: 'bg-emerald-100 text-emerald-800',
      cancelled: 'bg-zinc-200 text-zinc-600',
    };
    return map[status] || 'bg-zinc-200 text-zinc-600';
  }
}
