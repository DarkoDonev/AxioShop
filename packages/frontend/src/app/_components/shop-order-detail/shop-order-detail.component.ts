import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {AppUiService} from '../../_services/app-ui.service';
import {ShopService} from '../../_services/shop.service';
import {OrderDetailResponse} from '@shared/api/ShopController-types';
import {ORDER_STATUSES, OrderStatus} from '@shared/db-models/IOrder';

@Component({
  selector: 'app-shop-order-detail',
  templateUrl: './shop-order-detail.component.html',
})
export class ShopOrderDetailComponent implements OnInit {
  order: OrderDetailResponse | null = null;
  isLoading = true;
  isSaving = false;
  error = '';
  successMessage = '';

  statusOptions: Array<{value: OrderStatus; label: string}> = [];

  statusForm = new FormGroup({
    status: new FormControl<OrderStatus>('pending', {nonNullable: true, validators: [Validators.required]}),
  });

  constructor(
    private shopService: ShopService,
    private route: ActivatedRoute,
    private router: Router,
    readonly appUi: AppUiService,
  ) {
    this.statusOptions = ORDER_STATUSES.map(status => ({
      value: status,
      label: this.appUi.orderStatusLabel(status),
    }));
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(['/shop/orders']);
      return;
    }
    this.loadOrder(id);
  }

  loadOrder(id: number): void {
    this.isLoading = true;
    this.error = '';
    this.shopService.getOrder(id).subscribe({
      next: order => {
        this.order = order;
        this.statusForm.patchValue({status: order.status});
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.orderDetail.loadFailed;
        this.isLoading = false;
      },
    });
  }

  updateStatus(): void {
    if (!this.order || this.statusForm.invalid) {
      return;
    }

    this.isSaving = true;
    this.error = '';
    this.successMessage = '';

    this.shopService.updateOrderStatus(this.order.id!, this.statusForm.getRawValue()).subscribe({
      next: order => {
        this.order = order;
        this.successMessage = this.appUi.ui.shop.orderDetail.updated;
        this.isSaving = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.orderDetail.updateFailed;
        this.isSaving = false;
      },
    });
  }

  formatCurrency(value: number): string {
    return this.appUi.formatMoney(value);
  }

  formatDate(value: Date | string | undefined): string {
    if (!value) {
      return '';
    }
    return new Date(value).toLocaleString('mk-MK');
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
