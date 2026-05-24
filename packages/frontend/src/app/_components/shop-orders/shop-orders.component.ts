import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {
  FulfillmentAction,
  getPrimaryFulfillmentAction,
  getSecondaryFulfillmentAction,
  ShopOrderFulfillmentFilter,
} from '@shared/data/order-fulfillment';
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
  activeTab: ShopOrderFulfillmentFilter = 'to_ship';
  isLoading = true;
  error = '';
  actionOrderId: number | null = null;
  searchQuery = '';
  dateFrom = '';
  dateTo = '';

  readonly tabs: Array<{id: ShopOrderFulfillmentFilter; label: string}> = [];

  constructor(
    private shopService: ShopService,
    private route: ActivatedRoute,
    private router: Router,
    readonly appUi: AppUiService,
  ) {
    const t = this.appUi.ui.shop.orders.tabs;
    this.tabs = [
      {id: 'to_ship', label: t.toShip},
      {id: 'in_transit', label: t.inTransit},
      {id: 'completed', label: t.completed},
      {id: 'all', label: t.all},
    ];
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const fulfillment = params.get('fulfillment') as ShopOrderFulfillmentFilter | null;
      if (fulfillment && this.tabs.some(tab => tab.id === fulfillment)) {
        this.activeTab = fulfillment;
      }
      this.searchQuery = params.get('search') ?? '';
      this.dateFrom = params.get('dateFrom') ?? '';
      this.dateTo = params.get('dateTo') ?? '';
      this.loadOrders();
    });
  }

  selectTab(tab: ShopOrderFulfillmentFilter): void {
    this.activeTab = tab;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {fulfillment: tab === 'all' ? null : tab},
      queryParamsHandling: 'merge',
    });
  }

  loadOrders(): void {
    this.isLoading = true;
    this.error = '';
    this.shopService.getOrders({
      fulfillment: this.activeTab === 'all' ? undefined : this.activeTab,
      search: this.searchQuery || undefined,
      dateFrom: this.dateFrom || undefined,
      dateTo: this.dateTo || undefined,
    }).subscribe({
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

  applyFilters(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: this.searchQuery.trim() || null,
        dateFrom: this.dateFrom || null,
        dateTo: this.dateTo || null,
      },
      queryParamsHandling: 'merge',
    });
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.dateFrom = '';
    this.dateTo = '';
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {search: null, dateFrom: null, dateTo: null},
      queryParamsHandling: 'merge',
    });
  }

  canCancel(order: OrderListItem): boolean {
    return order.status !== 'delivered' && order.status !== 'cancelled';
  }

  cancelOrder(order: OrderListItem, event?: Event): void {
    event?.stopPropagation();
    if (!order.id || !this.canCancel(order)) {
      return;
    }
    this.actionOrderId = order.id;
    this.shopService.updateOrderStatus(order.id, {status: 'cancelled'}).subscribe({
      next: updated => {
        this.actionOrderId = null;
        order.status = updated.status;
        if (this.activeTab !== 'all' && !this.orderMatchesTab(updated.status)) {
          this.orders = this.orders.filter(row => row.id !== order.id);
        }
      },
      error: () => {
        this.actionOrderId = null;
        this.error = this.appUi.ui.shop.orders.actions.failed;
      },
    });
  }

  viewOrder(order: OrderListItem): void {
    this.router.navigate(['/shop/orders', order.id]);
  }

  primaryAction(order: OrderListItem): FulfillmentAction | null {
    return getPrimaryFulfillmentAction(order.status);
  }

  secondaryAction(order: OrderListItem): FulfillmentAction | null {
    return getSecondaryFulfillmentAction(order.status);
  }

  applyAction(order: OrderListItem, action: FulfillmentAction, event?: Event): void {
    event?.stopPropagation();
    if (order.id == null) {
      return;
    }
    this.actionOrderId = order.id;
    this.shopService.updateOrderStatus(order.id, {status: action.nextStatus}).subscribe({
      next: updated => {
        this.actionOrderId = null;
        order.status = updated.status;
        if (this.activeTab !== 'all' && !this.orderMatchesTab(updated.status)) {
          this.orders = this.orders.filter(row => row.id !== order.id);
        }
      },
      error: () => {
        this.actionOrderId = null;
        this.error = this.appUi.ui.shop.orders.actions.failed;
      },
    });
  }

  isActionLoading(orderId: number | undefined): boolean {
    return orderId != null && this.actionOrderId === orderId;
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

  private orderMatchesTab(status: OrderStatus): boolean {
    if (this.activeTab === 'all') {
      return true;
    }
    if (this.activeTab === 'to_ship') {
      return status === 'pending' || status === 'confirmed' || status === 'processing';
    }
    if (this.activeTab === 'in_transit') {
      return status === 'shipped';
    }
    return status === 'delivered' || status === 'cancelled';
  }
}
