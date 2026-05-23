import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import {StoreCategory} from '@shared/api/StoreController-types';
import {IProduct} from '@shared/db-models/IProduct';
import {CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {AppUiService} from '../../_services/app-ui.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {StorefrontLabels} from '@shared/data/storefront-labels';

@Component({
  selector: 'app-store-browse',
  templateUrl: './store-browse.component.html',
})
export class StoreBrowseComponent implements OnInit {
  categories: StoreCategory[] = [];
  products: IProduct[] = [];
  selectedCategoryId: number | null = null;
  selectedCategory: StoreCategory | null = null;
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

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const categoryParam = params.get('categoryId');
      this.selectedCategoryId = categoryParam ? Number(categoryParam) : null;
      this.loadData();
    });
  }

  loadData(): void {
    this.isLoading = true;
    this.error = '';
    const products$ = this.selectedCategoryId != null
      ? this.storeService.getProducts(this.selectedCategoryId)
      : this.storeService.getProducts();

    forkJoin({
      categories: this.storeService.getCategories(),
      products: products$,
    }).subscribe({
      next: ({categories, products}) => {
        this.categories = categories;
        this.products = products;
        this.selectedCategory = categories.find(c => c.id === this.selectedCategoryId) ?? null;
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Could not load the shop. Please try again later.';
        this.isLoading = false;
      },
    });
  }

  selectCategory(categoryId: number | null): void {
    if (categoryId == null) {
      this.router.navigate(['/store']);
      return;
    }
    this.router.navigate(['/store/category', categoryId]);
  }

  viewProduct(product: IProduct): void {
    this.router.navigate(['/store/products', product.id]);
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
}
