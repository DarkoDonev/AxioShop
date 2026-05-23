import {Component, OnInit} from '@angular/core';
import {FormBuilder, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {CartLine, CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {TokenStorageService} from '../../_services/token-storage.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {StorefrontLabels} from '@shared/data/storefront-labels';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  lines: CartLine[] = [];
  isSubmitting = false;
  error = '';

  readonly form = this.fb.group({
    customer_name: ['', [Validators.required]],
    customer_email: ['', [Validators.required, Validators.email]],
    customer_phone: [''],
  });

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private storeService: StoreService,
    private tokenStorageService: TokenStorageService,
    private router: Router,
    private labelsService: StorefrontLabelsService,
  ) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  ngOnInit(): void {
    this.storeService.getProducts().subscribe({
      next: products => this.cartService.hydrate(products),
    });

    this.cartService.lines$.subscribe(lines => {
      this.lines = lines;
      if (!lines.length) {
        this.router.navigate(['/cart']);
      }
    });

    const user = this.tokenStorageService.getUser();
    if (user) {
      this.form.patchValue({
        customer_name: `${user.name || ''} ${user.surname || ''}`.trim(),
        customer_email: user.email || '',
        customer_phone: user.mobile_phone || '',
      });
    }
  }

  get subtotal(): number {
    return this.cartService.subtotal;
  }

  get deliveryFee(): number {
    return this.labelsService.deliveryFee;
  }

  get total(): number {
    return this.subtotal + this.deliveryFee;
  }

  get isFreeDelivery(): boolean {
    return this.labelsService.delivery.mode === 'free';
  }

  submit(): void {
    if (this.form.invalid || !this.lines.length) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.error = '';

    const value = this.form.getRawValue();
    this.storeService.createOrder({
      customer_name: value.customer_name!.trim(),
      customer_email: value.customer_email!.trim(),
      customer_phone: value.customer_phone?.trim() || null,
      items: this.lines.map(line => ({
        product_id: line.product.id!,
        quantity: line.quantity,
      })),
    }).subscribe({
      next: order => {
        this.cartService.clear();
        this.router.navigate(['/order-confirmation', order.id]);
      },
      error: err => {
        this.error = err?.error?.message || this.l.messages.orderFailed;
        this.isSubmitting = false;
      },
    });
  }

  lineTotal(line: CartLine): number {
    return this.storeService.effectivePrice(line.product) * line.quantity;
  }

  formatPrice(value: number): string {
    return this.storeService.formatPrice(value);
  }
}
