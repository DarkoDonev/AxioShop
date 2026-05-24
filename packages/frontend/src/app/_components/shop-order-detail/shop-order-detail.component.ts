import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {AppUiService} from '../../_services/app-ui.service';
import {ShopService} from '../../_services/shop.service';
import {OrderDetailResponse} from '@shared/api/ShopController-types';
import {
  FulfillmentAction,
  getPrimaryFulfillmentAction,
  getSecondaryFulfillmentAction,
} from '@shared/data/order-fulfillment';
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

  shopNoteForm = new FormGroup({
    shop_note: new FormControl('', {nonNullable: true}),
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
        this.shopNoteForm.patchValue({shop_note: order.shop_note ?? ''});
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.orderDetail.loadFailed;
        this.isLoading = false;
      },
    });
  }

  get primaryAction(): FulfillmentAction | null {
    return this.order ? getPrimaryFulfillmentAction(this.order.status) : null;
  }

  get secondaryAction(): FulfillmentAction | null {
    return this.order ? getSecondaryFulfillmentAction(this.order.status) : null;
  }

  applyFulfillmentAction(action: FulfillmentAction): void {
    if (!this.order?.id) {
      return;
    }
    this.isSaving = true;
    this.error = '';
    this.successMessage = '';
    this.shopService.updateOrderStatus(this.order.id, {status: action.nextStatus}).subscribe({
      next: order => {
        this.order = order;
        this.statusForm.patchValue({status: order.status});
        this.successMessage = this.appUi.ui.shop.orders.actions.success;
        this.isSaving = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.orders.actions.failed;
        this.isSaving = false;
      },
    });
  }

  saveShopNote(): void {
    if (!this.order?.id) {
      return;
    }
    this.isSaving = true;
    this.error = '';
    this.successMessage = '';
    const note = this.shopNoteForm.getRawValue().shop_note.trim();
    this.shopService.updateOrderNote(this.order.id, {shop_note: note || null}).subscribe({
      next: order => {
        this.order = order;
        this.successMessage = this.appUi.ui.shop.orderDetail.shopNoteSaved;
        this.isSaving = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.orderDetail.updateFailed;
        this.isSaving = false;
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

  isStepDone(step: OrderStatus): boolean {
    if (!this.order) {
      return false;
    }
    const order = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
    const current = order.indexOf(this.order.status);
    const target = order.indexOf(step);
    if (this.order.status === 'cancelled') {
      return false;
    }
    return current >= target && current >= 0 && target >= 0;
  }

  isStepCurrent(step: OrderStatus): boolean {
    return this.order?.status === step;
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
