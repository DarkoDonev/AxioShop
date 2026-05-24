import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AppUiService} from '../../_services/app-ui.service';
import {StoreService} from '../../_services/store.service';
import {StorefrontContextService} from '../../_services/storefront-context.service';
import {OrderDetailResponse} from '@shared/api/StoreController-types';
import {OrderStatus} from '@shared/db-models/IOrder';

@Component({
  selector: 'app-account-order-detail',
  templateUrl: './account-order-detail.component.html',
})
export class AccountOrderDetailComponent implements OnInit {
  order: OrderDetailResponse | null = null;
  isLoading = true;
  error = '';

  constructor(
    private storeService: StoreService,
    private route: ActivatedRoute,
    private router: Router,
    private shopContext: StorefrontContextService,
    readonly appUi: AppUiService,
  ) {
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(this.shopContext.link('account'));
      return;
    }
    this.loadOrder(id);
  }

  loadOrder(id: number): void {
    this.isLoading = true;
    this.error = '';
    this.storeService.getMyOrder(this.shopContext.slug!, id).subscribe({
      next: order => {
        this.order = order;
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.account.ordersLoadFailed;
        this.isLoading = false;
      },
    });
  }

  get itemsSubtotal(): number {
    if (!this.order?.items?.length) {
      return 0;
    }
    return this.order.items.reduce((sum, item) => sum + Number(item.line_total), 0);
  }

  get orderDeliveryFee(): number {
    return Number(this.order?.delivery_fee ?? 0);
  }

  itemEffectivePrice(item: {unit_price: number; discount_price?: number | null}): number {
    if (item.discount_price != null && Number(item.discount_price) < Number(item.unit_price)) {
      return Number(item.discount_price);
    }
    return Number(item.unit_price);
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
      hour: '2-digit',
      minute: '2-digit',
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
