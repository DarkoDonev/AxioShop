import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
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
        this.error = err?.error?.message || 'Failed to load orders.';
        this.isLoading = false;
      },
    });
  }

  viewOrder(order: OrderListItem): void {
    this.router.navigate(['/shop/orders', order.id]);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(value);
  }

  formatDate(value: Date | string | undefined): string {
    if (!value) {
      return '';
    }
    return new Date(value).toLocaleDateString('en-US', {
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
