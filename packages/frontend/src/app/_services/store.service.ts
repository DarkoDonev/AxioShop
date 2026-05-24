import {Injectable} from '@angular/core';
import {StoreLocale} from '@shared/data/store-locale';
import {StorefrontLabelsService} from './storefront-labels.service';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from 'src/environments/environment';
import {
  CreateOrderBody,
  CreateOrderResponse,
  OrderDetailResponse,
  OrderListItem,
  ProductSortOption,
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
  private readonly apiOrigin = environment.apiUrl.replace('/api', '');

  constructor(
    private http: HttpClient,
    private labelsService: StorefrontLabelsService,
  ) {
  }

  private storeApi(shopSlug: string): string {
    return `${environment.apiUrl}/s/${shopSlug}/`;
  }

  getProductImageUrl(imagePath: string | null | undefined): string | null {
    if (!imagePath) {
      return null;
    }
    return `${this.apiOrigin}/${imagePath}`;
  }

  getStoreInfo(shopSlug: string): Observable<StoreInfoResponse> {
    return this.http.get<StoreInfoResponse>(this.storeApi(shopSlug) + 'info');
  }

  getCategories(shopSlug: string): Observable<StoreCategory[]> {
    return this.http.get<StoreCategory[]>(this.storeApi(shopSlug) + 'categories');
  }

  getProducts(shopSlug: string, options?: {
    categoryId?: number;
    search?: string;
    sort?: ProductSortOption;
  }): Observable<IProduct[]> {
    const params = new URLSearchParams();
    if (options?.categoryId != null) {
      params.set('categoryId', String(options.categoryId));
    }
    if (options?.search?.trim()) {
      params.set('q', options.search.trim());
    }
    if (options?.sort) {
      params.set('sort', options.sort);
    }
    const query = params.toString();
    return this.http.get<IProduct[]>(`${this.storeApi(shopSlug)}products${query ? `?${query}` : ''}`);
  }

  getProduct(shopSlug: string, id: number): Observable<IProduct> {
    return this.http.get<IProduct>(`${this.storeApi(shopSlug)}products/${id}`);
  }

  createOrder(shopSlug: string, body: CreateOrderBody): Observable<CreateOrderResponse> {
    return this.http.post<CreateOrderResponse>(this.storeApi(shopSlug) + 'orders', body, httpOptions);
  }

  getMyOrders(shopSlug: string): Observable<OrderListItem[]> {
    return this.http.get<OrderListItem[]>(this.storeApi(shopSlug) + 'orders');
  }

  getMyOrder(shopSlug: string, id: number): Observable<OrderDetailResponse> {
    return this.http.get<OrderDetailResponse>(`${this.storeApi(shopSlug)}orders/${id}`);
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
