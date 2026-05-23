import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {CartLine, CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {AppUiService} from '../../_services/app-ui.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {StorefrontLabels} from '@shared/data/storefront-labels';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
})
export class CartComponent implements OnInit {
  lines: CartLine[] = [];
  isLoading = true;

  constructor(
    private cartService: CartService,
    private storeService: StoreService,
    private router: Router,
    private labelsService: StorefrontLabelsService,
    readonly appUi: AppUiService,
  ) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  ngOnInit(): void {
    this.storeService.getProducts().subscribe({
      next: products => {
        this.cartService.hydrate(products);
        this.lines = this.cartService.lines;
        this.isLoading = false;
      },
      error: () => {
        this.lines = this.cartService.lines;
        this.isLoading = false;
      },
    });

    this.cartService.lines$.subscribe(lines => {
      this.lines = lines;
    });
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

  updateQuantity(productId: number, quantity: number): void {
    this.cartService.setQuantity(productId, quantity);
  }

  remove(productId: number): void {
    this.cartService.removeProduct(productId);
  }

  goToCheckout(): void {
    if (!this.lines.length) {
      return;
    }
    this.router.navigate(['/checkout']);
  }

  getProductImageUrl(line: CartLine): string | null {
    return this.storeService.getProductImageUrl(line.product.image_path);
  }

  linePrice(line: CartLine): number {
    return this.storeService.effectivePrice(line.product) * line.quantity;
  }

  unitPrice(line: CartLine): number {
    return this.storeService.effectivePrice(line.product);
  }

  formatPrice(value: number): string {
    return this.storeService.formatPrice(value);
  }
}
