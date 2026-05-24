import {Component, OnInit} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {AppUiService} from '../../_services/app-ui.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';

@Component({
  selector: 'app-shop-store-orders',
  templateUrl: './shop-store-orders.component.html',
})
export class ShopStoreOrdersComponent implements OnInit {
  isLoading = true;
  isSaving = false;
  error = '';
  message = '';

  readonly form = this.fb.group({
    require_order_confirmation: this.fb.nonNullable.control(false),
    order_notification_email: this.fb.control(''),
  });

  constructor(
    private fb: FormBuilder,
    private labelsService: StorefrontLabelsService,
    readonly appUi: AppUiService,
  ) {
  }

  ngOnInit(): void {
    this.labelsService.loadForShop().subscribe({
      next: settings => {
        this.form.patchValue({
          require_order_confirmation: settings.orderSettings.requireOrderConfirmation,
          order_notification_email: settings.orderSettings.orderNotificationEmail ?? '',
        });
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.orderSettings.loadFailed;
        this.isLoading = false;
      },
    });
  }

  save(): void {
    this.error = '';
    this.message = '';
    this.isSaving = true;
    const value = this.form.getRawValue();
    this.labelsService.updateForShop({
      orderSettings: {
        requireOrderConfirmation: value.require_order_confirmation,
        orderNotificationEmail: value.order_notification_email?.trim() || null,
      },
    }).subscribe({
      next: () => {
        this.message = this.appUi.ui.shop.orderSettings.saved;
        this.isSaving = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.orderSettings.saveFailed;
        this.isSaving = false;
      },
    });
  }
}
