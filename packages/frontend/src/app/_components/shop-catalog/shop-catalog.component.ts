import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {AppUiService} from '../../_services/app-ui.service';
import {ShopService} from '../../_services/shop.service';
import {ICategory} from '@shared/db-models/ICategory';
import {IProduct} from '@shared/db-models/IProduct';

@Component({
  selector: 'app-shop-catalog',
  templateUrl: './shop-catalog.component.html',
})
export class ShopCatalogComponent implements OnInit {
  categories: ICategory[] = [];
  products: IProduct[] = [];
  selectedCategoryId: number | null = null;
  isLoading = true;
  error = '';
  successMessage = '';

  showCategoryModal = false;
  editingCategory: ICategory | null = null;
  categoryToDelete: ICategory | null = null;
  isDeletingCategory = false;
  showProductModal = false;
  selectedProductIds = new Set<number>();
  isBulkSaving = false;
  selectedImageFile: File | null = null;
  imagePreviewUrl: string | null = null;

  categoryForm = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    active: new FormControl(true, {nonNullable: true}),
  });

  productForm = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    description: new FormControl('', {nonNullable: true}),
    price: new FormControl(0, {nonNullable: true, validators: [Validators.required, Validators.min(0)]}),
    discount_price: new FormControl<number | null>(null),
    active: new FormControl(true, {nonNullable: true}),
  });

  constructor(
    private shopService: ShopService,
    private router: Router,
    readonly appUi: AppUiService,
  ) {
  }

  get selectedCount(): number {
    return this.selectedProductIds.size;
  }

  get allSelected(): boolean {
    return this.products.length > 0 && this.products.every(p => p.id != null && this.selectedProductIds.has(p.id));
  }

  get c() {
    return this.appUi.ui.shop.catalog;
  }

  get common() {
    return this.appUi.ui.common;
  }

  ngOnInit(): void {
    this.loadCatalog();
  }

  get selectedCategory(): ICategory | undefined {
    return this.categories.find(c => c.id === this.selectedCategoryId);
  }

  get discountPercentHint(): string | null {
    const price = Number(this.productForm.get('price')?.value);
    const discount = this.productForm.get('discount_price')?.value;
    if (!price || discount == null || Number(discount) >= price) {
      return null;
    }
    const percent = Math.round((1 - Number(discount) / price) * 100);
    return `${percent}% off`;
  }

  loadCatalog(): void {
    this.isLoading = true;
    this.error = '';
    this.shopService.getCategories().subscribe({
      next: categories => {
        this.categories = categories;
        if (!this.selectedCategoryId && categories.length) {
          this.selectedCategoryId = categories[0].id!;
        }
        this.loadProducts();
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to load categories.';
        this.isLoading = false;
      },
    });
  }

  loadProducts(): void {
    if (this.selectedCategoryId == null) {
      this.products = [];
      this.selectedProductIds.clear();
      this.isLoading = false;
      return;
    }

    this.shopService.getProducts(this.selectedCategoryId).subscribe({
      next: products => {
        this.products = products;
        this.selectedProductIds.clear();
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to load products.';
        this.isLoading = false;
      },
    });
  }

  selectCategory(categoryId: number): void {
    this.selectedCategoryId = categoryId;
    this.isLoading = true;
    this.loadProducts();
  }

  toggleProductSelection(productId: number | undefined, event: Event): void {
    event.stopPropagation();
    if (productId == null) {
      return;
    }
    if (this.selectedProductIds.has(productId)) {
      this.selectedProductIds.delete(productId);
    } else {
      this.selectedProductIds.add(productId);
    }
  }

  toggleSelectAll(event: Event): void {
    event.stopPropagation();
    if (this.allSelected) {
      this.selectedProductIds.clear();
      return;
    }
    for (const product of this.products) {
      if (product.id != null) {
        this.selectedProductIds.add(product.id);
      }
    }
  }

  duplicateProduct(product: IProduct, event: Event): void {
    event.stopPropagation();
    if (!product.id) {
      return;
    }
    this.shopService.duplicateProduct(product.id).subscribe({
      next: created => {
        this.successMessage = 'Product duplicated.';
        this.router.navigate(['/shop/catalog/products', created.id]);
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to duplicate product.';
      },
    });
  }

  bulkSetActive(active: boolean): void {
    const ids = [...this.selectedProductIds];
    if (!ids.length) {
      return;
    }
    this.isBulkSaving = true;
    this.shopService.bulkUpdateProducts({product_ids: ids, active}).subscribe({
      next: () => {
        this.isBulkSaving = false;
        this.successMessage = active ? 'Products activated.' : 'Products deactivated.';
        this.loadProducts();
      },
      error: err => {
        this.isBulkSaving = false;
        this.error = err?.error?.message || 'Bulk update failed.';
      },
    });
  }

  viewProduct(product: IProduct, event?: Event): void {
    event?.stopPropagation();
    this.router.navigate(['/shop/catalog/products', product.id]);
  }

  openCategoryModal(category?: ICategory): void {
    this.editingCategory = category || null;
    this.categoryForm.reset({
      name: category?.name || '',
      active: category?.active ?? true,
    });
    this.showCategoryModal = true;
  }

  closeCategoryModal(): void {
    this.showCategoryModal = false;
    this.editingCategory = null;
  }

  saveCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const body = this.categoryForm.getRawValue();
    const request = this.editingCategory
      ? this.shopService.updateCategory(this.editingCategory.id!, body)
      : this.shopService.createCategory(body);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingCategory ? 'Category updated.' : 'Category created.';
        this.closeCategoryModal();
        this.loadCatalog();
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to save category.';
      },
    });
  }

  openDeleteCategoryModal(category: ICategory, event: Event): void {
    event.stopPropagation();
    this.categoryToDelete = category;
  }

  closeDeleteCategoryModal(): void {
    if (this.isDeletingCategory) {
      return;
    }
    this.categoryToDelete = null;
  }

  confirmDeleteCategory(): void {
    const category = this.categoryToDelete;
    if (!category?.id) {
      return;
    }

    this.isDeletingCategory = true;
    this.error = '';
    this.shopService.deleteCategory(category.id).subscribe({
      next: () => {
        this.successMessage = 'Category deleted.';
        if (this.selectedCategoryId === category.id) {
          this.selectedCategoryId = null;
        }
        this.categoryToDelete = null;
        this.isDeletingCategory = false;
        this.loadCatalog();
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to delete category.';
        this.isDeletingCategory = false;
      },
    });
  }

  openProductModal(): void {
    if (!this.selectedCategoryId) {
      this.error = 'Select a category first.';
      return;
    }

    this.selectedImageFile = null;
    this.imagePreviewUrl = null;
    this.productForm.reset({
      name: '',
      description: '',
      price: 0,
      discount_price: null,
      active: true,
    });
    this.showProductModal = true;
  }

  closeProductModal(): void {
    this.showProductModal = false;
    this.selectedImageFile = null;
    this.imagePreviewUrl = null;
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    this.selectedImageFile = file;
    this.imagePreviewUrl = URL.createObjectURL(file);
  }

  saveProduct(): void {
    if (this.productForm.invalid || this.selectedCategoryId == null) {
      this.productForm.markAllAsTouched();
      return;
    }

    const raw = this.productForm.getRawValue();
    const body = {
      name: raw.name,
      description: raw.description || null,
      price: Number(raw.price),
      discount_price: raw.discount_price != null ? Number(raw.discount_price) : null,
      active: raw.active,
      category_id: this.selectedCategoryId,
    };

    this.shopService.createProduct(body).subscribe({
      next: product => {
        if (this.selectedImageFile) {
          this.shopService.uploadProductImage(product.id!, this.selectedImageFile).subscribe({
            next: () => this.afterProductCreate(product.id!),
            error: err => {
              this.error = err?.error?.message || 'Product created but image upload failed.';
              this.afterProductCreate(product.id!);
            },
          });
        } else {
          this.afterProductCreate(product.id!);
        }
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to create product.';
      },
    });
  }

  private afterProductCreate(productId: number): void {
    this.closeProductModal();
    this.router.navigate(['/shop/catalog/products', productId]);
  }

  getProductImageUrl(product: IProduct): string | null {
    return this.shopService.getUploadUrl(product.image_path);
  }

  formatPrice(value: number): string {
    return new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(value);
  }

  hasDiscount(product: IProduct): boolean {
    return product.discount_price != null && Number(product.discount_price) < Number(product.price);
  }

  effectivePrice(product: IProduct): number {
    return this.hasDiscount(product) ? Number(product.discount_price) : Number(product.price);
  }
}
