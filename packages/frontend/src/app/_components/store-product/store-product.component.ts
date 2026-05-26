import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {IProduct} from '@shared/db-models/IProduct';
import {IProductSize} from '@shared/db-models/IProductSize';
import {CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {AppUiService} from '../../_services/app-ui.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {SeoService} from '../../_services/seo.service';
import {StorefrontLabels} from '@shared/data/storefront-labels';
import {StorefrontContextService} from '../../_services/storefront-context.service';
import {storefrontPublicPath} from '../../_utils/storefront-path';

@Component({
  selector: 'app-store-product',
  templateUrl: './store-product.component.html',
})
export class StoreProductComponent implements OnInit {
  product: IProduct | null = null;
  quantity = 1;
  selectedSizeId: number | null = null;
  sizeError = '';
  isLoading = true;
  error = '';

  constructor(
    private storeService: StoreService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router,
    private labelsService: StorefrontLabelsService,
    private seo: SeoService,
    readonly appUi: AppUiService,
    private shopContext: StorefrontContextService,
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

  get hasSizes(): boolean {
    return (this.product?.sizes?.length ?? 0) > 0;
  }

  get selectedSize(): IProductSize | null {
    if (!this.product?.sizes?.length || this.selectedSizeId == null) {
      return null;
    }
    return this.product.sizes.find(size => size.id === this.selectedSizeId) ?? null;
  }

  get maxQuantity(): number {
    if (this.hasSizes) {
      return this.selectedSize?.stock ?? 0;
    }
    return 9999;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id || Number.isNaN(id)) {
      this.router.navigate(this.shopContext.link());
      return;
    }

    const slug = this.shopContext.resolveSlug(this.route);
    if (!slug) {
      return;
    }
    this.storeService.getProduct(slug, id).subscribe({
      next: product => {
        this.product = product;
        this.isLoading = false;
        const siteName = this.l.brand.siteName;
        const description = (product.description || `${product.name} — ${siteName}`).slice(0, 160);
        const image = this.getProductImageUrl();
        const price = this.effectivePrice();
        this.seo.update({
          title: `${product.name} | ${siteName}`,
          description,
          path: storefrontPublicPath(slug, 'products', String(product.id)),
          image,
          type: 'product',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description: product.description || product.name,
            image: image ?? undefined,
            offers: {
              '@type': 'Offer',
              priceCurrency: this.labelsService.locale === 'mk' ? 'MKD' : 'USD',
              price: String(price),
              availability: 'https://schema.org/InStock',
            },
          },
        });
      },
      error: () => {
        this.error = 'Product not found.';
        this.isLoading = false;
      },
    });
  }

  selectSize(size: IProductSize): void {
    if (size.stock <= 0 || size.id == null) {
      return;
    }
    this.selectedSizeId = size.id;
    this.sizeError = '';
    if (this.quantity > size.stock) {
      this.quantity = size.stock;
    }
  }

  onQuantityChange(): void {
    const max = this.maxQuantity;
    if (max > 0 && this.quantity > max) {
      this.quantity = max;
    }
    if (this.quantity < 1) {
      this.quantity = 1;
    }
  }

  addToCart(): void {
    if (!this.product) {
      return;
    }

    if (this.hasSizes && this.selectedSizeId == null) {
      this.sizeError = this.l.messages.sizeRequired;
      return;
    }

    if (this.hasSizes && this.maxQuantity < 1) {
      this.sizeError = this.l.product.sizeOutOfStock;
      return;
    }

    this.sizeError = '';
    const qty = Math.min(Math.max(1, Math.floor(this.quantity)), this.maxQuantity);
    this.cartService.addProduct(this.product, qty, {
      product_size_id: this.selectedSizeId,
      size_label: this.selectedSize?.size_label ?? null,
    });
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

  sizeStockLabel(size: IProductSize): string {
    if (size.stock <= 0) {
      return this.l.product.sizeOutOfStock;
    }
    return this.l.product.sizeInStock.replace('{count}', String(size.stock));
  }

  isSizeSelected(size: IProductSize): boolean {
    return size.id != null && size.id === this.selectedSizeId;
  }
}
