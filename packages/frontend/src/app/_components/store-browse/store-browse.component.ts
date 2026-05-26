import {Component, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {Subject, Subscription, debounceTime, distinctUntilChanged, forkJoin, of} from 'rxjs';
import {ProductSortOption, StoreCategory} from '@shared/api/StoreController-types';
import {IProduct} from '@shared/db-models/IProduct';
import {CartService} from '../../_services/cart.service';
import {SeoService} from '../../_services/seo.service';
import {StoreService} from '../../_services/store.service';
import {AppUiService} from '../../_services/app-ui.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {StorefrontLabels} from '@shared/data/storefront-labels';
import {StorefrontContextService} from '../../_services/storefront-context.service';
import {storefrontPublicPath} from '../../_utils/storefront-path';

@Component({
  selector: 'app-store-browse',
  templateUrl: './store-browse.component.html',
})
export class StoreBrowseComponent implements OnInit, OnDestroy {
  categories: StoreCategory[] = [];
  products: IProduct[] = [];
  selectedCategoryId: number | null = null;
  selectedCategory: StoreCategory | null = null;
  searchQuery = '';
  sort: ProductSortOption = 'name_asc';
  isLoading = true;
  error = '';
  private readonly searchInput$ = new Subject<string>();
  private subscriptions = new Subscription();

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

  get emptyMessage(): string {
    return this.searchQuery.trim()
      ? this.l.store.noSearchResults
      : this.l.store.noProducts;
  }

  ngOnInit(): void {
    this.subscriptions.add(
      this.searchInput$.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => {
        this.updateQueryParams();
        this.loadProducts();
      }),
    );

    this.subscriptions.add(
      this.route.queryParamMap.subscribe(() => {
        this.searchQuery = this.route.snapshot.queryParamMap.get('q') ?? '';
        const sortParam = this.route.snapshot.queryParamMap.get('sort') as ProductSortOption | null;
        this.sort = this.isValidSort(sortParam) ? sortParam! : 'name_asc';
      }),
    );

    this.subscriptions.add(
      this.route.paramMap.subscribe(params => {
        const categoryParam = params.get('categoryId');
        this.selectedCategoryId = categoryParam ? Number(categoryParam) : null;
        this.loadData();
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  onSearchInput(value: string): void {
    this.searchQuery = value;
    this.searchInput$.next(value);
  }

  onSortChange(value: string): void {
    this.sort = this.isValidSort(value) ? value : 'name_asc';
    this.updateQueryParams();
    this.loadProducts();
  }

  loadData(): void {
    const slug = this.shopContext.resolveSlug(this.route);
    if (!slug) {
      return;
    }

    this.isLoading = true;
    this.error = '';
    forkJoin({
      categories: this.storeService.getCategories(slug),
      products: this.fetchProducts(),
    }).subscribe({
      next: ({categories, products}) => {
        this.categories = categories;
        this.products = products;
        this.selectedCategory = categories.find(c => c.id === this.selectedCategoryId) ?? null;
        this.isLoading = false;
        this.applySeo();
      },
      error: () => {
        this.error = 'Could not load the shop. Please try again later.';
        this.isLoading = false;
      },
    });
  }

  loadProducts(): void {
    this.isLoading = true;
    this.fetchProducts().subscribe({
      next: products => {
        this.products = products;
        this.isLoading = false;
        this.applySeo();
      },
      error: () => {
        this.error = 'Could not load products. Please try again later.';
        this.isLoading = false;
      },
    });
  }

  selectCategory(categoryId: number | null): void {
    const query = this.buildQueryParams();
    if (categoryId == null) {
      this.router.navigate(this.shopContext.link(), {queryParams: query});
      return;
    }
    this.router.navigate(this.shopContext.link('category', String(categoryId)), {queryParams: query});
  }

  viewProduct(product: IProduct): void {
    this.router.navigate(this.shopContext.link('products', String(product.id!)));
  }

  addToCart(product: IProduct, event?: Event): void {
    event?.stopPropagation();
    if (event?.currentTarget) {
      const button = event.currentTarget as HTMLElement;
      button.classList.add('product-add-pulse');
      setTimeout(() => button.classList.remove('product-add-pulse'), 350);
    }
    this.cartService.addProduct(product);
  }

  getProductImageUrl(product: IProduct): string | null {
    return this.storeService.getProductImageUrl(product.image_path);
  }

  effectivePrice(product: IProduct): number {
    return this.storeService.effectivePrice(product);
  }

  hasDiscount(product: IProduct): boolean {
    return this.storeService.hasDiscount(product);
  }

  formatPrice(value: number): string {
    return this.storeService.formatPrice(value);
  }

  private fetchProducts() {
    const slug = this.shopContext.resolveSlug(this.route);
    if (!slug) {
      return of([]);
    }
    return this.storeService.getProducts(slug, {
      categoryId: this.selectedCategoryId ?? undefined,
      search: this.searchQuery,
      sort: this.sort,
    });
  }

  private updateQueryParams(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.buildQueryParams(),
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private buildQueryParams(): Record<string, string | null> {
    const q = this.searchQuery.trim();
    return {
      q: q || null,
      sort: this.sort === 'name_asc' ? null : this.sort,
    };
  }

  private isValidSort(value: string | null): value is ProductSortOption {
    return value === 'name_asc'
      || value === 'name_desc'
      || value === 'price_asc'
      || value === 'price_desc'
      || value === 'newest';
  }

  private applySeo(): void {
    const siteName = this.l.brand.siteName;
    const categoryName = this.selectedCategory?.name;
    const title = categoryName
      ? `${categoryName} | ${siteName}`
      : `${this.l.nav.shop} | ${siteName}`;
    const description = categoryName
      ? `${categoryName} — ${this.products.length} ${this.l.store.productCountSuffix} ${siteName}.`
      : `${this.l.hero.subtitle} ${siteName}.`;
    const slug = this.shopContext.resolveSlug(this.route)!;
    const path = this.selectedCategoryId != null
      ? storefrontPublicPath(slug, 'category', String(this.selectedCategoryId))
      : storefrontPublicPath(slug);

    this.seo.update({
      title,
      description: description.slice(0, 160),
      path,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        description,
        url: path,
      },
    });
  }
}
