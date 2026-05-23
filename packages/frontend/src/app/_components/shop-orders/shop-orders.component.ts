import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AppUiService} from '../../_services/app-ui.service';
import {ShopService} from '../../_services/shop.service';
import {OrderListItem} from '@shared/api/ShopController-types';
import {OrderStatus} from '@shared/db-models/IOrder';

@Component({
  selector: 'app-shop-orders',
  templateUrl: './shop-orders.component.html',
})
export class ShopOrdersComponent implements OnInit {
  orders: OrderListItem[] = [];
  isLoading = true;
  error = '';

  constructor(
    private shopService: ShopService,
    private router: Router,
    readonly appUi: AppUiService,
  ) {
  }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.error = '';
    this.shopService.getOrders().subscribe({
      next: orders => {
        this.orders = orders;
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.orders.loadFailed;
        this.isLoading = false;
      },
    });
  }

  viewOrder(order: OrderListItem): void {
    this.router.navigate(['/shop/orders', order.id]);
  }

  formatCurrency(value: number): string {
    return this.appUi.formatMoney(value);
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
