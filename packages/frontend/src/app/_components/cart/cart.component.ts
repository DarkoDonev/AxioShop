import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {cartLineKey, CartLine, CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {StorefrontContextService} from '../../_services/storefront-context.service';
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
    private shopContext: StorefrontContextService,
    private router: Router,
    private labelsService: StorefrontLabelsService,
    readonly appUi: AppUiService,
  ) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  ngOnInit(): void {
    const slug = this.shopContext.slug!;
    this.storeService.getProducts(slug).subscribe({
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

  updateQuantity(line: CartLine, quantity: number): void {
    this.cartService.setQuantity(cartLineKey(line), quantity);
  }

  remove(line: CartLine): void {
    this.cartService.removeLine(cartLineKey(line));
  }

  goToCheckout(): void {
    if (!this.lines.length) {
      return;
    }
    const shopId = this.shopContext.shopId;
    if (shopId != null && this.cartService.lines.length) {
      this.router.navigate(this.shopContext.link('checkout'));
    }
  }

  getProductImageUrl(line: CartLine): string | null {
    return this.storeService.getProductImageUrl(line.product.image_path);
  }

  linePrice(line: CartLine): number {
    return this.storeService.effectivePrice(line.product) * line.quantity;
  }

  originalLinePrice(line: CartLine): number {
    return Number(line.product.price) * line.quantity;
  }

  unitPrice(line: CartLine): number {
    return this.storeService.effectivePrice(line.product);
  }

  originalUnitPrice(line: CartLine): number {
    return Number(line.product.price);
  }

  hasDiscount(line: CartLine): boolean {
    return this.storeService.hasDiscount(line.product);
  }

  lineSavings(line: CartLine): number {
    if (!this.hasDiscount(line)) {
      return 0;
    }
    return this.originalLinePrice(line) - this.linePrice(line);
  }

  unitSavings(line: CartLine): number {
    if (!this.hasDiscount(line)) {
      return 0;
    }
    return this.originalUnitPrice(line) - this.unitPrice(line);
  }

  get totalSavings(): number {
    return this.lines.reduce((sum, line) => sum + this.lineSavings(line), 0);
  }

  get originalSubtotal(): number {
    return this.lines.reduce((sum, line) => sum + this.originalLinePrice(line), 0);
  }

  hasSizes(line: CartLine): boolean {
    return (line.product.sizes?.length ?? 0) > 0;
  }

  maxQuantity(line: CartLine): number {
    return this.cartService.maxQuantityFor(line.product, line.product_size_id ?? null);
  }

  canIncrease(line: CartLine): boolean {
    return line.quantity < this.maxQuantity(line);
  }

  sizeStockLabel(stock: number): string {
    if (stock <= 0) {
      return this.l.product.sizeOutOfStock;
    }
    return this.l.product.sizeInStock.replace('{count}', String(stock));
  }

  formatPrice(value: number): string {
    return this.storeService.formatPrice(value);
  }
}
