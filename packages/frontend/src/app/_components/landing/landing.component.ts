import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import {StoreCategory} from '@shared/api/StoreController-types';
import {StorefrontLabels} from '@shared/data/storefront-labels';
import {IProduct} from '@shared/db-models/IProduct';
import {CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';

const CATEGORY_GRADIENTS = [
  'from-zinc-800 to-zinc-600',
  'from-stone-700 to-stone-500',
  'from-neutral-800 to-neutral-600',
  'from-slate-800 to-slate-600',
  'from-gray-800 to-gray-600',
];

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
})
export class LandingComponent implements OnInit {
  spotlightCategories: StoreCategory[] = [];
  featuredProducts: IProduct[] = [];
  newArrivals: IProduct[] = [];
  heroProduct: IProduct | null = null;
  isLoading = true;
  error = '';

  constructor(
    private storeService: StoreService,
    private cartService: CartService,
    private labelsService: StorefrontLabelsService,
    private router: Router,
  ) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  ngOnInit(): void {
    forkJoin({
      info: this.storeService.getStoreInfo(),
      categories: this.storeService.getCategories(),
      products: this.storeService.getProducts(),
    }).subscribe({
      next: ({info, categories, products}) => {
        this.labelsService.setFromStoreInfo(info);
        this.spotlightCategories = this.pickRandom(categories, 4);
        this.featuredProducts = this.pickRandom(products, 8);
        const usedIds = new Set(this.featuredProducts.map(p => p.id));
        const remaining = products.filter(p => !usedIds.has(p.id));
        this.newArrivals = this.pickRandom(remaining.length ? remaining : products, 4);
        this.heroProduct = this.featuredProducts[0] ?? products[0] ?? null;
        this.isLoading = false;
      },
      error: () => {
        this.error = this.labelsService.labels.messages.shopUnavailable;
        this.isLoading = false;
      },
    });
  }

  categoryGradient(index: number): string {
    return CATEGORY_GRADIENTS[index % CATEGORY_GRADIENTS.length];
  }

  browseCategory(categoryId: number): void {
    this.router.navigate(['/store/category', categoryId]);
  }

  viewProduct(product: IProduct): void {
    this.router.navigate(['/store/products', product.id]);
  }

  addToCart(product: IProduct, event: Event): void {
    event.stopPropagation();
    const button = event.currentTarget as HTMLElement;
    button.classList.add('product-add-pulse');
    setTimeout(() => button.classList.remove('product-add-pulse'), 350);
    this.cartService.addProduct(product);
  }

  getProductImageUrl(product: IProduct): string | null {
    return this.storeService.getProductImageUrl(product.image_path);
  }

  effectivePrice(product: IProduct): number {
    return this.storeService.effectivePrice(product);
  }

  formatPrice(value: number): string {
    return this.storeService.formatPrice(value);
  }

  private pickRandom<T>(items: T[], count: number): T[] {
    if (!items.length) {
      return [];
    }
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(count, copy.length));
  }
}
