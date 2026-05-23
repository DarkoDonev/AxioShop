import {Component, OnInit} from '@angular/core';
import {STORE_LOCALE_LABELS, STORE_LOCALES, StoreLocale} from '@shared/data/store-locale';
import {AppUiService} from '../../_services/app-ui.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {
  buildStorefrontLabelsForm,
  labelsFromForm,
  StorefrontLabelsForm,
} from '../../utils/storefront-labels-form';

@Component({
  selector: 'app-shop-storefront-labels',
  templateUrl: './shop-storefront-labels.component.html',
})
export class ShopStorefrontLabelsComponent implements OnInit {
  /** Exposed for template disable check. */
  readonly labelsService: StorefrontLabelsService;
  readonly localeOptions = STORE_LOCALES.map(code => ({
    code,
    label: `${STORE_LOCALE_LABELS[code].name} (${STORE_LOCALE_LABELS[code].nativeName})`,
  }));

  labelsForm!: StorefrontLabelsForm;
  selectedLocale: StoreLocale = 'en';
  isLoading = true;
  isSaving = false;
  isSavingLocale = false;
  error = '';
  message = '';

  constructor(
    labelsService: StorefrontLabelsService,
    readonly appUi: AppUiService,
  ) {
    this.labelsService = labelsService;
  }

  ngOnInit(): void {
    this.labelsService.loadForShop().subscribe({
      next: settings => {
        this.selectedLocale = settings.locale;
        this.labelsForm = buildStorefrontLabelsForm(settings.labels);
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.storefrontLabels.loadFailed;
        this.selectedLocale = this.labelsService.locale;
        this.labelsForm = buildStorefrontLabelsForm(this.labelsService.getDefaultsForLocale(this.selectedLocale));
        this.isLoading = false;
      },
    });
  }

  get trustControls() {
    return this.labelsForm.controls.trust.controls;
  }

  applyLanguage(): void {
    if (this.selectedLocale === this.labelsService.locale) {
      return;
    }

    this.error = '';
    this.message = '';
    this.isSavingLocale = true;
    this.labelsService.updateForShop({
      locale: this.selectedLocale,
      applyLocalePreset: true,
    }).subscribe({
      next: settings => {
        this.labelsForm = buildStorefrontLabelsForm(settings.labels);
        this.message = this.appUi.ui.shop.storefrontLabels.languageSaved;
        this.isSavingLocale = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.storefrontLabels.languageFailed;
        this.selectedLocale = this.labelsService.locale;
        this.isSavingLocale = false;
      },
    });
  }

  save(): void {
    this.error = '';
    this.message = '';
    if (this.labelsForm.invalid) {
      this.labelsForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.labelsService.updateForShop({labels: labelsFromForm(this.labelsForm)}).subscribe({
      next: () => {
        this.message = this.appUi.ui.shop.storefrontLabels.saved;
        this.isSaving = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.storefrontLabels.saveFailed;
        this.isSaving = false;
      },
    });
  }

  resetToDefaults(): void {
    this.labelsForm = buildStorefrontLabelsForm(this.labelsService.getDefaultsForLocale(this.selectedLocale));
    this.message = this.appUi.ui.shop.storefrontLabels.resetMessage;
  }
}
