import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {BehaviorSubject, Observable, of} from 'rxjs';
import {catchError, map, tap} from 'rxjs/operators';
import {environment} from 'src/environments/environment';
import {
  DEFAULT_STOREFRONT_LABELS,
  getDefaultStorefrontLabels,
  mergeStorefrontLabels,
  StorefrontLabels,
} from '@shared/data/storefront-labels';
import {
  DEFAULT_STORE_DELIVERY,
  deliveryCharge,
  normalizeStoreDelivery,
  StoreDeliverySettings,
} from '@shared/data/store-delivery';
import {
  DEFAULT_STORE_ORDER_SETTINGS,
  StoreOrderSettings,
} from '@shared/data/store-order-settings';
import {DEFAULT_STORE_LOCALE, StoreLocale} from '@shared/data/store-locale';
import {
  StorefrontSettingsResponse,
  UpdateStorefrontSettingsBody,
} from '@shared/api/StorefrontLabels-types';
import {StoreInfoResponse} from '@shared/api/StoreController-types';

const httpOptions = {
  headers: new HttpHeaders({'Content-Type': 'application/json'}),
};

@Injectable({
  providedIn: 'root',
})
export class StorefrontLabelsService {
  private readonly labelsSubject = new BehaviorSubject<StorefrontLabels>(DEFAULT_STOREFRONT_LABELS);
  private readonly localeSubject = new BehaviorSubject<StoreLocale>(DEFAULT_STORE_LOCALE);
  private readonly deliverySubject = new BehaviorSubject<StoreDeliverySettings>(DEFAULT_STORE_DELIVERY);
  private readonly orderSettingsSubject = new BehaviorSubject<StoreOrderSettings>(DEFAULT_STORE_ORDER_SETTINGS);
  readonly labels$ = this.labelsSubject.asObservable();
  readonly locale$ = this.localeSubject.asObservable();
  readonly delivery$ = this.deliverySubject.asObservable();
  readonly orderSettings$ = this.orderSettingsSubject.asObservable();

  constructor(private http: HttpClient) {
  }

  get labels(): StorefrontLabels {
    return this.labelsSubject.value;
  }

  get locale(): StoreLocale {
    return this.localeSubject.value;
  }

  get delivery(): StoreDeliverySettings {
    return this.deliverySubject.value;
  }

  get deliveryFee(): number {
    return deliveryCharge(this.delivery);
  }

  get orderSettings(): StoreOrderSettings {
    return this.orderSettingsSubject.value;
  }

  loadFromStore(): Observable<StorefrontLabels> {
    return this.http.get<StoreInfoResponse>(environment.apiUrl + '/store/info').pipe(
      map(info => this.applyStoreInfo(info)),
      tap(labels => this.labelsSubject.next(labels)),
      catchError(() => {
        this.localeSubject.next(DEFAULT_STORE_LOCALE);
        this.deliverySubject.next(DEFAULT_STORE_DELIVERY);
        this.orderSettingsSubject.next(DEFAULT_STORE_ORDER_SETTINGS);
        this.labelsSubject.next(DEFAULT_STOREFRONT_LABELS);
        return of(DEFAULT_STOREFRONT_LABELS);
      }),
    );
  }

  loadForShop(): Observable<StorefrontSettingsResponse> {
    return this.http.get<StorefrontSettingsResponse>(environment.apiUrl + '/shop/storefront-labels').pipe(
      tap(settings => this.applySettings(settings)),
    );
  }

  updateForShop(body: UpdateStorefrontSettingsBody): Observable<StorefrontSettingsResponse> {
    return this.http.patch<StorefrontSettingsResponse>(
      environment.apiUrl + '/shop/storefront-labels',
      body,
      httpOptions,
    ).pipe(
      tap(settings => this.applySettings(settings)),
    );
  }

  setFromStoreInfo(info: StoreInfoResponse): void {
    this.labelsSubject.next(this.applyStoreInfo(info));
  }

  setLabels(labels: StorefrontLabels): void {
    this.labelsSubject.next(labels);
  }

  setLocale(locale: StoreLocale): void {
    this.localeSubject.next(locale);
  }

  getDefaultsForLocale(locale: StoreLocale = this.locale): StorefrontLabels {
    return getDefaultStorefrontLabels(locale);
  }

  private applyStoreInfo(info: StoreInfoResponse): StorefrontLabels {
    const locale = info.locale ?? DEFAULT_STORE_LOCALE;
    this.localeSubject.next(locale);
    this.deliverySubject.next(normalizeStoreDelivery(info.delivery));
    this.orderSettingsSubject.next(info.orderSettings ?? DEFAULT_STORE_ORDER_SETTINGS);
    return mergeStorefrontLabels({
      ...info.labels,
      brand: {
        ...info.labels.brand,
        siteName: info.labels.brand.siteName || info.displayName,
      },
    }, locale);
  }

  private applySettings(settings: StorefrontSettingsResponse): void {
    this.localeSubject.next(settings.locale);
    this.deliverySubject.next(normalizeStoreDelivery(settings.delivery));
    this.orderSettingsSubject.next(settings.orderSettings ?? DEFAULT_STORE_ORDER_SETTINGS);
    this.labelsSubject.next(settings.labels);
  }
}
