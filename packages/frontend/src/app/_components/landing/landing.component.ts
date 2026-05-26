import {Component, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import {StoreCategory} from '@shared/api/StoreController-types';
import {StorefrontLabels} from '@shared/data/storefront-labels';
import {IProduct} from '@shared/db-models/IProduct';
import {CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {StorefrontContextService} from '../../_services/storefront-context.service';
import {storefrontPublicPath} from '../../_utils/storefront-path';
import {SeoService} from '../../_services/seo.service';

const CATEGORY_GRADIENTS = [
  'from-zinc-900 to-zinc-700',
  'from-slate-900 to-slate-700',
  'from-neutral-900 to-neutral-700',
  'from-stone-900 to-stone-700',
  'from-gray-900 to-gray-700',
  'from-zinc-800 to-zinc-600',
];

interface HeroSlide {
  imageUrl: string | null;
  alt: string;
}

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
})
export class LandingComponent implements OnInit, OnDestroy {
  allCategories: StoreCategory[] = [];
  bannerCategories: StoreCategory[] = [];
  carouselCategories: StoreCategory[] = [];
  heroSlides: HeroSlide[] = [];
  heroIndex = 0;
  bestsellerProduct: IProduct | null = null;
  newestProducts: IProduct[] = [];
  topRatedProducts: IProduct[] = [];
  onSaleProducts: IProduct[] = [];
  bestsellerRow: IProduct[] = [];
  allProducts: IProduct[] = [];
  isLoading = true;
  error = '';
  private heroTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private storeService: StoreService,
    private cartService: CartService,
    private labelsService: StorefrontLabelsService,
    private seo: SeoService,
    private router: Router,
    private route: ActivatedRoute,
    private shopContext: StorefrontContextService,
  ) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  ngOnInit(): void {
    const slug = this.shopContext.resolveSlug(this.route);
    if (!slug) {
      return;
    }
    forkJoin({
      categories: this.storeService.getCategories(slug),
      products: this.storeService.getProducts(slug),
    }).subscribe({
      next: ({categories, products}) => {
        this.allCategories = categories;
        this.allProducts = products;
        this.bannerCategories = categories.slice(0, 2);
        this.carouselCategories = categories.slice(0, 6);
        this.bestsellerProduct = products[0] ?? null;
        this.newestProducts = this.sortNewest(products, 12);
        this.topRatedProducts = this.pickEvery(products, 12, 1);
        this.onSaleProducts = products.filter(p => this.storeService.hasDiscount(p)).slice(0, 12);
        if (!this.onSaleProducts.length) {
          this.onSaleProducts = this.pickEvery(products, 12, 2);
        }
        this.bestsellerRow = this.pickEvery(products, 12, 0);
        this.heroSlides = this.buildHeroSlides(products);
        this.startHeroRotation();
        this.isLoading = false;
        const siteName = this.l.brand.siteName;
        const shopPath = storefrontPublicPath(slug);
        this.seo.update({
          title: siteName,
          description: this.l.hero.subtitle.slice(0, 160),
          path: shopPath,
          image: this.heroSlides[0]?.imageUrl ?? null,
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

  ngOnDestroy(): void {
    this.stopHeroRotation();
  }

  get hasSplitLogo(): boolean {
    return !!(this.l.brand.logoPrimary && this.l.brand.logoAccent);
  }

  categoryGradient(index: number): string {
    return CATEGORY_GRADIENTS[index % CATEGORY_GRADIENTS.length];
  }

  categoryImageUrl(categoryId: number): string | null {
    const product = this.allProducts.find(
      p => p.category_id === categoryId && this.getProductImageUrl(p),
    );
    return product ? this.getProductImageUrl(product) : null;
  }

  browseCategory(categoryId: number): void {
    this.router.navigate(this.shopContext.link('category', String(categoryId)));
  }

  viewProduct(product: IProduct): void {
    this.router.navigate(this.shopContext.link('products', String(product.id!)));
  }

  addToCart(product: IProduct, event: Event): void {
    event.stopPropagation();
    if ((product.sizes?.length ?? 0) > 0) {
      this.router.navigate(this.shopContext.link('products', String(product.id!)));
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

  listPrice(product: IProduct): number {
    return Number(product.price);
  }

  hasDiscount(product: IProduct): boolean {
    return this.storeService.hasDiscount(product);
  }

  formatPrice(value: number): string {
    return this.storeService.formatPrice(value);
  }

  setHeroSlide(index: number): void {
    if (!this.heroSlides.length) {
      return;
    }
    this.heroIndex = index % this.heroSlides.length;
  }

  private startHeroRotation(): void {
    this.stopHeroRotation();
    if (this.heroSlides.length < 2) {
      return;
    }
    this.heroTimer = setInterval(() => {
      this.heroIndex = (this.heroIndex + 1) % this.heroSlides.length;
    }, 5500);
  }

  private stopHeroRotation(): void {
    if (this.heroTimer != null) {
      clearInterval(this.heroTimer);
      this.heroTimer = null;
    }
  }

  private buildHeroSlides(products: IProduct[]): HeroSlide[] {
    const withImages = products
      .map(p => ({imageUrl: this.getProductImageUrl(p), alt: p.name}))
      .filter((s): s is HeroSlide => !!s.imageUrl);
    if (withImages.length) {
      return withImages.slice(0, 4);
    }
    return [{imageUrl: null, alt: this.l.brand.siteName}];
  }

  private sortNewest(products: IProduct[], count: number): IProduct[] {
    return [...products]
      .sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0))
      .slice(0, count);
  }

  private pickEvery(products: IProduct[], count: number, offset: number): IProduct[] {
    if (!products.length) {
      return [];
    }
    const result: IProduct[] = [];
    for (let i = 0; i < count && i < products.length; i++) {
      result.push(products[(i + offset) % products.length]);
    }
    return result;
  }
}
