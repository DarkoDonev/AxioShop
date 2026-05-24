import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {AppUiService} from '../../_services/app-ui.service';
import {ShopContextService} from '../../_services/shop-context.service';
import {ShopService} from '../../_services/shop.service';

@Component({
  selector: 'app-shop-store-branding',
  templateUrl: './shop-store-branding.component.html',
})
export class ShopStoreBrandingComponent implements OnInit {
  isLoading = true;
  isSaving = false;
  isUploadingLogo = false;
  error = '';
  message = '';
  logoPreviewUrl: string | null = null;

  form = new FormGroup({
    slug: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    accent_color: new FormControl('#d97706', {nonNullable: true}),
  });

  constructor(
    private shopService: ShopService,
    private shopContext: ShopContextService,
    readonly appUi: AppUiService,
  ) {
  }

  get b() {
    return this.appUi.ui.shop.branding;
  }

  ngOnInit(): void {
    this.shopContext.load().subscribe({
      next: ctx => {
        this.form.patchValue({
          slug: ctx.slug,
          name: ctx.name,
          accent_color: ctx.accentColor || '#d97706',
        });
        this.logoPreviewUrl = this.shopService.getUploadUrl(ctx.logoUrl);
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || this.b.loadFailed;
        this.isLoading = false;
      },
    });
  }

  get shareUrl(): string {
    return this.shopContext.snapshot?.shareUrl || '';
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.error = '';
    this.message = '';
    const raw = this.form.getRawValue();

    this.shopService.updateBranding({
      slug: raw.slug,
      name: raw.name,
      accent_color: raw.accent_color || null,
    }).subscribe({
      next: ctx => {
        this.shopContext.patchContext(ctx);
        this.message = this.b.saved;
        this.isSaving = false;
      },
      error: err => {
        this.error = err?.error?.message || this.b.saveFailed;
        this.isSaving = false;
      },
    });
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.isUploadingLogo = true;
    this.error = '';
    this.shopService.uploadLogo(file).subscribe({
      next: ctx => {
        this.shopContext.patchContext(ctx);
        this.logoPreviewUrl = this.shopService.getUploadUrl(ctx.logoUrl);
        this.message = this.b.saved;
        this.isUploadingLogo = false;
      },
      error: err => {
        this.error = err?.error?.message || this.b.saveFailed;
        this.isUploadingLogo = false;
      },
    });
  }
}
