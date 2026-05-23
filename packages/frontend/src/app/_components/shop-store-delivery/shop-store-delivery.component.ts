import {Component, OnInit} from '@angular/core';
import {FormBuilder, Validators} from '@angular/forms';
import {DeliveryMode} from '@shared/data/store-delivery';
import {AppUiService} from '../../_services/app-ui.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';

@Component({
  selector: 'app-shop-store-delivery',
  templateUrl: './shop-store-delivery.component.html',
})
export class ShopStoreDeliveryComponent implements OnInit {
  isLoading = true;
  isSaving = false;
  error = '';
  message = '';

  readonly form = this.fb.group({
    mode: this.fb.nonNullable.control<DeliveryMode>('free'),
    fee: this.fb.nonNullable.control(0, [Validators.min(0.01)]),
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
        this.patchFromSettings(settings.delivery);
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.delivery.loadFailed;
        this.patchFromSettings(this.labelsService.delivery);
        this.isLoading = false;
      },
    });

    this.form.controls.mode.valueChanges.subscribe(mode => {
      if (mode === 'free') {
        this.form.controls.fee.disable({emitEvent: false});
      } else {
        this.form.controls.fee.enable({emitEvent: false});
      }
    });
  }

  get isPaid(): boolean {
    return this.form.controls.mode.value === 'paid';
  }

  save(): void {
    this.error = '';
    this.message = '';

    if (this.isPaid && this.form.controls.fee.invalid) {
      this.form.controls.fee.markAsTouched();
      this.error = this.appUi.ui.shop.delivery.feeInvalid;
      return;
    }

    const mode = this.form.controls.mode.value;
    const fee = mode === 'paid' ? Number(this.form.controls.fee.value) : 0;

    this.isSaving = true;
    this.labelsService.updateForShop({delivery: {mode, fee}}).subscribe({
      next: settings => {
        this.patchFromSettings(settings.delivery);
        this.message = this.appUi.ui.shop.delivery.saved;
        this.isSaving = false;
      },
      error: err => {
        this.error = err?.error?.message || this.appUi.ui.shop.delivery.saveFailed;
        this.isSaving = false;
      },
    });
  }

  private patchFromSettings(delivery: {mode: DeliveryMode; fee: number}): void {
    this.form.patchValue({
      mode: delivery.mode,
      fee: delivery.fee > 0 ? delivery.fee : 5,
    }, {emitEvent: false});
    if (delivery.mode === 'free') {
      this.form.controls.fee.disable({emitEvent: false});
    } else {
      this.form.controls.fee.enable({emitEvent: false});
    }
  }
}
