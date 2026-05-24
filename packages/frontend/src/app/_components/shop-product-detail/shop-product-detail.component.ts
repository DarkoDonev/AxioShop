import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {FormArray, FormControl, FormGroup, Validators} from '@angular/forms';
import {ProductSizeBody} from '@shared/api/ShopController-types';
import {IProductSize} from '@shared/db-models/IProductSize';
import {AppUiService} from '../../_services/app-ui.service';
import {ShopContextService} from '../../_services/shop-context.service';
import {ShopService} from '../../_services/shop.service';
import {ICategory} from '@shared/db-models/ICategory';
import {IProduct} from '@shared/db-models/IProduct';

@Component({
  selector: 'app-shop-product-detail',
  templateUrl: './shop-product-detail.component.html',
})
export class ShopProductDetailComponent implements OnInit {
  product: IProduct | null = null;
  categories: ICategory[] = [];
  isLoading = true;
  isSaving = false;
  isDeleting = false;
  showDeleteModal = false;
  error = '';
  successMessage = '';
  selectedImageFile: File | null = null;
  imagePreviewUrl: string | null = null;

  productForm = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    category_id: new FormControl<number | null>(null, {validators: [Validators.required]}),
    description: new FormControl('', {nonNullable: true}),
    price: new FormControl(0, {nonNullable: true, validators: [Validators.required, Validators.min(0)]}),
    discount_price: new FormControl<number | null>(null),
    active: new FormControl(true, {nonNullable: true}),
  });

  sizeRows = new FormArray<FormGroup<{
    size_label: FormControl<string>;
    stock: FormControl<number>;
  }>>([]);

  constructor(
    private shopService: ShopService,
    private shopContext: ShopContextService,
    private route: ActivatedRoute,
    private router: Router,
    readonly appUi: AppUiService,
  ) {
  }

  get pd() {
    return this.appUi.ui.shop.productDetail;
  }

  ngOnInit(): void {
    this.shopContext.load().subscribe({error: () => undefined});
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(['/shop/catalog']);
      return;
    }
    this.loadProduct(id);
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

  get categoryName(): string {
    const categoryId = this.product?.category_id;
    return this.categories.find(c => c.id === categoryId)?.name || 'Uncategorized';
  }

  loadProduct(id: number): void {
    this.isLoading = true;
    this.error = '';

    this.shopService.getCategories().subscribe({
      next: categories => {
        this.categories = categories;
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to load categories.';
      },
    });

    this.shopService.getProduct(id).subscribe({
      next: product => {
        this.setProduct(product);
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to load product.';
        this.isLoading = false;
      },
    });
  }

  private setProduct(product: IProduct): void {
    this.product = product;
    this.imagePreviewUrl = this.shopService.getUploadUrl(product.image_path);
    this.productForm.patchValue({
      name: product.name,
      category_id: product.category_id ?? null,
      description: product.description || '',
      price: product.price,
      discount_price: product.discount_price ?? null,
      active: product.active,
    });
    this.rebuildSizeRows(product.sizes ?? []);
  }

  addSizeRow(label = '', stock = 0): void {
    this.sizeRows.push(new FormGroup({
      size_label: new FormControl(label, {nonNullable: true}),
      stock: new FormControl(stock, {nonNullable: true, validators: [Validators.min(0)]}),
    }));
  }

  removeSizeRow(index: number): void {
    this.sizeRows.removeAt(index);
  }

  private rebuildSizeRows(sizes: IProductSize[]): void {
    this.sizeRows.clear();
    for (const size of sizes) {
      this.addSizeRow(size.size_label, size.stock);
    }
  }

  private sizesPayload(): ProductSizeBody[] {
    return this.sizeRows.getRawValue()
      .filter(row => row.size_label?.trim())
      .map(row => ({
        size_label: row.size_label.trim(),
        stock: Math.max(0, Math.floor(Number(row.stock))),
      }));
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
    if (!this.product || this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const raw = this.productForm.getRawValue();
    const body = {
      name: raw.name,
      category_id: raw.category_id!,
      description: raw.description || null,
      price: Number(raw.price),
      discount_price: raw.discount_price != null ? Number(raw.discount_price) : null,
      active: raw.active,
      sizes: this.sizesPayload(),
    };

    this.isSaving = true;
    this.error = '';
    this.successMessage = '';

    this.shopService.updateProduct(this.product.id!, body).subscribe({
      next: product => {
        if (this.selectedImageFile) {
          this.shopService.uploadProductImage(product.id!, this.selectedImageFile).subscribe({
            next: updated => {
              this.setProduct(updated);
              this.selectedImageFile = null;
              this.successMessage = 'Product updated successfully.';
              this.isSaving = false;
            },
            error: err => {
              this.error = err?.error?.message || 'Product saved but image upload failed.';
              this.isSaving = false;
            },
          });
        } else {
          this.setProduct(product);
          this.successMessage = 'Product updated successfully.';
          this.isSaving = false;
        }
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to update product.';
        this.isSaving = false;
      },
    });
  }

  openDeleteModal(): void {
    if (!this.product) {
      return;
    }
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    if (this.isDeleting) {
      return;
    }
    this.showDeleteModal = false;
  }

  confirmDelete(): void {
    if (!this.product?.id) {
      return;
    }

    this.isDeleting = true;
    this.error = '';
    this.shopService.deleteProduct(this.product.id).subscribe({
      next: () => {
        this.showDeleteModal = false;
        this.router.navigate(['/shop/catalog']);
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to delete product.';
        this.isDeleting = false;
      },
    });
  }

  previewOnStorefront(): void {
    const slug = this.shopContext.snapshot?.slug;
    if (!slug || !this.product?.id) {
      return;
    }
    const path = `/s/${slug}/products/${this.product.id}`;
    window.open(path, '_blank', 'noopener,noreferrer');
  }

  formatPrice(value: number): string {
    return new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(value);
  }

  hasDiscount(): boolean {
    if (!this.product) {
      return false;
    }
    return this.product.discount_price != null && Number(this.product.discount_price) < Number(this.product.price);
  }

  effectivePrice(): number {
    if (!this.product) {
      return 0;
    }
    return this.hasDiscount() ? Number(this.product.discount_price) : Number(this.product.price);
  }
}
