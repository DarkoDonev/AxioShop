import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {IProduct} from '@shared/db-models/IProduct';
import {CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {AppUiService} from '../../_services/app-ui.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {StorefrontLabels} from '@shared/data/storefront-labels';

@Component({
  selector: 'app-store-product',
  templateUrl: './store-product.component.html',
})
export class StoreProductComponent implements OnInit {
  product: IProduct | null = null;
  quantity = 1;
  isLoading = true;
  error = '';
  constructor(
    private storeService: StoreService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router,
    private labelsService: StorefrontLabelsService,
    readonly appUi: AppUiService,
  ) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  get deliveryLine(): string {
    const delivery = this.labelsService.delivery;
    if (delivery.mode === 'free') {
      return this.l.product.freeDelivery;
    }
    return `${this.l.product.paidDelivery} (${this.formatPrice(delivery.fee)})`;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id || Number.isNaN(id)) {
      this.router.navigate(['/store']);
      return;
    }

    this.storeService.getProduct(id).subscribe({
      next: product => {
        this.product = product;
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Product not found.';
        this.isLoading = false;
      },
    });
  }

  addToCart(): void {
    if (!this.product) {
      return;
    }
    this.cartService.addProduct(this.product, this.quantity);
  }

  getProductImageUrl(): string | null {
    return this.product ? this.storeService.getProductImageUrl(this.product.image_path) : null;
  }

  effectivePrice(): number {
    return this.product ? this.storeService.effectivePrice(this.product) : 0;
  }

  hasDiscount(): boolean {
    return this.product ? this.storeService.hasDiscount(this.product) : false;
  }

  formatPrice(value: number): string {
    return this.storeService.formatPrice(value);
  }
}
