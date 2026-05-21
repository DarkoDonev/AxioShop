import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {FormControl, FormGroup, Validators} from '@angular/forms';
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

  statusOptions = ORDER_STATUSES.map(status => ({
    value: status,
    label: status.charAt(0).toUpperCase() + status.slice(1),
  }));

  statusForm = new FormGroup({
    status: new FormControl<OrderStatus>('pending', {nonNullable: true, validators: [Validators.required]}),
  });

  constructor(
    private shopService: ShopService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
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
        this.error = err?.error?.message || 'Failed to load order.';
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
        this.successMessage = 'Order status updated.';
        this.isSaving = false;
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to update status.';
        this.isSaving = false;
      },
    });
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(value);
  }

  formatDate(value: Date | string | undefined): string {
    if (!value) {
      return '';
    }
    return new Date(value).toLocaleString('en-US');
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
