import {Injectable} from '@angular/core';
import {StoreLocale} from '@shared/data/store-locale';
import {StorefrontLabelsService} from './storefront-labels.service';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from 'src/environments/environment';
import {
  CreateOrderBody,
  CreateOrderResponse,
  StoreCategory,
  StoreInfoResponse,
} from '@shared/api/StoreController-types';
import {IProduct} from '@shared/db-models/IProduct';

const httpOptions = {
  headers: new HttpHeaders({'Content-Type': 'application/json'}),
};

@Injectable({
  providedIn: 'root',
})
export class StoreService {
  private readonly storeApi = environment.apiUrl + '/store/';
  private readonly apiOrigin = environment.apiUrl.replace('/api', '');

  constructor(
    private http: HttpClient,
    private labelsService: StorefrontLabelsService,
  ) {
  }

  getProductImageUrl(imagePath: string | null | undefined): string | null {
    if (!imagePath) {
      return null;
    }
    return `${this.apiOrigin}/${imagePath}`;
  }

  getStoreInfo(): Observable<StoreInfoResponse> {
    return this.http.get<StoreInfoResponse>(this.storeApi + 'info');
  }

  getCategories(): Observable<StoreCategory[]> {
    return this.http.get<StoreCategory[]>(this.storeApi + 'categories');
  }

  getProducts(categoryId?: number): Observable<IProduct[]> {
    const query = categoryId != null ? `?categoryId=${categoryId}` : '';
    return this.http.get<IProduct[]>(this.storeApi + 'products' + query);
  }

  getProduct(id: number): Observable<IProduct> {
    return this.http.get<IProduct>(`${this.storeApi}products/${id}`);
  }

  createOrder(body: CreateOrderBody): Observable<CreateOrderResponse> {
    return this.http.post<CreateOrderResponse>(this.storeApi + 'orders', body, httpOptions);
  }

  effectivePrice(product: IProduct): number {
    const price = Number(product.price);
    const discount = product.discount_price != null ? Number(product.discount_price) : null;
    return discount != null && discount < price ? discount : price;
  }

  hasDiscount(product: IProduct): boolean {
    const price = Number(product.price);
    const discount = product.discount_price != null ? Number(product.discount_price) : null;
    return discount != null && discount < price;
  }

  formatPrice(value: number, locale?: StoreLocale): string {
    const resolved = locale ?? this.labelsService.locale;
    const intlLocale = resolved === 'mk' ? 'mk-MK' : 'en-US';
    const currency = resolved === 'mk' ? 'MKD' : 'USD';
    return new Intl.NumberFormat(intlLocale, {style: 'currency', currency}).format(value);
  }
}
