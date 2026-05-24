import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import {StoreCategory} from '@shared/api/StoreController-types';
import {StorefrontLabels} from '@shared/data/storefront-labels';
import {IProduct} from '@shared/db-models/IProduct';
import {CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {StorefrontContextService} from '../../_services/storefront-context.service';
import {SeoService} from '../../_services/seo.service';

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
    private seo: SeoService,
    private router: Router,
    private shopContext: StorefrontContextService,
  ) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  ngOnInit(): void {
    const slug = this.shopContext.slug!;
    forkJoin({
      categories: this.storeService.getCategories(slug),
      products: this.storeService.getProducts(slug),
    }).subscribe({
      next: ({categories, products}) => {
        this.spotlightCategories = this.pickRandom(categories, 4);
        this.featuredProducts = this.pickRandom(products, 8);
        const usedIds = new Set(this.featuredProducts.map(p => p.id));
        const remaining = products.filter(p => !usedIds.has(p.id));
        this.newArrivals = this.pickRandom(remaining.length ? remaining : products, 4);
        this.heroProduct = this.featuredProducts[0] ?? products[0] ?? null;
        this.isLoading = false;
        const siteName = this.l.brand.siteName;
        const shopPath = `/s/${slug}`;
        this.seo.update({
          title: `${siteName} — ${this.l.nav.shop}`,
          description: this.l.hero.subtitle.slice(0, 160),
          path: shopPath,
          image: this.heroProduct ? this.getProductImageUrl(this.heroProduct) : null,
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'Store',
            name: siteName,
            url: shopPath,
            description: this.l.hero.subtitle,
          },
        });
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
    this.router.navigate(this.shopContext.link('store', 'category', String(categoryId)));
  }

  viewProduct(product: IProduct): void {
    this.router.navigate(this.shopContext.link('store', 'products', String(product.id!)));
  }

  addToCart(product: IProduct, event: Event): void {
    event.stopPropagation();
    if ((product.sizes?.length ?? 0) > 0) {
      this.router.navigate(this.shopContext.link('store', 'products', String(product.id!)));
      return;
    }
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
