import {Component, OnInit} from '@angular/core';
import {AbstractControl, FormBuilder, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {CartLine, CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {StorefrontContextService} from '../../_services/storefront-context.service';
import {TokenStorageService} from '../../_services/token-storage.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {SeoService} from '../../_services/seo.service';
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
    customer_surname: ['', [Validators.required]],
    customer_email: ['', [Validators.required, Validators.email]],
    customer_phone: ['', [Validators.required]],
    postal_code: ['', [Validators.required]],
    city: ['', [Validators.required]],
    street_address: ['', [Validators.required]],
  });

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private storeService: StoreService,
    private shopContext: StorefrontContextService,
    private tokenStorageService: TokenStorageService,
    private router: Router,
    private labelsService: StorefrontLabelsService,
    private seo: SeoService,
  ) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  ngOnInit(): void {
    const slug = this.shopContext.slug!;
    this.seo.update({
      title: `${this.l.checkout.title} | ${this.l.brand.siteName}`,
      description: this.l.checkout.subtitle.slice(0, 160),
      path: `/${slug}/checkout`,
      robots: 'noindex,nofollow',
    });

    this.storeService.getProducts(slug).subscribe({
      next: products => this.cartService.hydrate(products),
    });

    this.cartService.lines$.subscribe(lines => {
      this.lines = lines;
      if (!lines.length) {
        this.router.navigate(this.shopContext.link('cart'));
      }
    });

    const user = this.tokenStorageService.getUser();
    if (user) {
      this.form.patchValue({
        customer_name: user.name || '',
        customer_surname: user.surname || '',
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

  get totalSavings(): number {
    return this.lines.reduce((sum, line) => sum + this.lineSavings(line), 0);
  }

  submit(): void {
    if (this.form.invalid || !this.lines.length) {
      this.form.markAllAsTouched();
      return;
    }

    const slug = this.shopContext.slug!;
    const shopId = this.shopContext.shopId;
    if (shopId == null) {
      this.error = this.l.messages.orderFailed;
      return;
    }

    this.isSubmitting = true;
    this.error = '';

    const value = this.form.getRawValue();
    this.storeService.createOrder(slug, {
      customer_name: value.customer_name!.trim(),
      customer_surname: value.customer_surname!.trim(),
      customer_email: value.customer_email!.trim(),
      customer_phone: value.customer_phone!.trim(),
      postal_code: value.postal_code!.trim(),
      city: value.city!.trim(),
      street_address: value.street_address!.trim(),
      items: this.lines.map(line => ({
        product_id: line.product.id!,
        quantity: line.quantity,
        product_size_id: line.product_size_id ?? null,
      })),
    }).subscribe({
      next: order => {
        this.cartService.clear();
        this.router.navigate(this.shopContext.link('order-confirmation', String(order.id)), {
          queryParams: {status: order.status},
        });
      },
      error: err => {
        this.error = err?.error?.message || this.l.messages.orderFailed;
        this.isSubmitting = false;
      },
    });
  }

  fieldError(control: AbstractControl | null): boolean {
    return !!control && control.touched && control.invalid;
  }

  lineTotal(line: CartLine): number {
    return this.storeService.effectivePrice(line.product) * line.quantity;
  }

  originalLineTotal(line: CartLine): number {
    return Number(line.product.price) * line.quantity;
  }

  hasDiscount(line: CartLine): boolean {
    return this.storeService.hasDiscount(line.product);
  }

  lineSavings(line: CartLine): number {
    if (!this.hasDiscount(line)) {
      return 0;
    }
    return this.originalLineTotal(line) - this.lineTotal(line);
  }

  formatPrice(value: number): string {
    return this.storeService.formatPrice(value);
  }
}
