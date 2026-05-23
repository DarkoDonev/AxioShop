import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Observable, of} from 'rxjs';
import {map, switchMap} from 'rxjs/operators';
import {environment} from 'src/environments/environment';
import {
  ChangeShopPasswordBody,
  CreateCategoryBody,
  CreateProductBody,
  OrderDetailResponse,
  OrderListItem,
  ShopStatsResponse,
  UpdateCategoryBody,
  UpdateOrderStatusBody,
  UpdateProductBody,
  UpdateShopProfileBody,
} from '@shared/api/ShopController-types';
import {ICategory} from '@shared/db-models/ICategory';
import {IProduct} from '@shared/db-models/IProduct';
import {IUser} from '@shared/db-models/IUser';

const httpOptions = {
  headers: new HttpHeaders({'Content-Type': 'application/json'}),
};

@Injectable({
  providedIn: 'root',
})
export class ShopService {
  private readonly shopApi = environment.apiUrl + '/shop/';
  private readonly apiOrigin = environment.apiUrl.replace('/api', '');

  constructor(private http: HttpClient) {
  }

  getUploadUrl(imagePath: string | null | undefined): string | null {
    if (!imagePath) {
      return null;
    }
    return `${this.apiOrigin}/${imagePath}`;
  }

  getStats(): Observable<ShopStatsResponse> {
    return this.http.get<Record<string, unknown>>(this.shopApi + 'stats').pipe(
      switchMap(raw => {
        const needsEnrichment = raw['activeProducts'] === undefined || raw['catalogValue'] === undefined;
        if (!needsEnrichment) {
          return of(this.normalizeStats(raw));
        }
        return this.getProducts().pipe(
          map(products => this.normalizeStats(raw, products)),
        );
      }),
    );
  }

  private normalizeStats(raw: Record<string, unknown>, products?: IProduct[]): ShopStatsResponse {
    const totalProducts = Number(raw['totalProducts'] ?? 0);
    const activeProducts = raw['activeProducts'] !== undefined
      ? Number(raw['activeProducts'])
      : (products?.filter(p => p.active).length ?? totalProducts);

    let catalogValue = Number(raw['catalogValue'] ?? 0);
    if (!catalogValue && products?.length) {
      catalogValue = this.computeCatalogValue(products);
    }

    return {
      totalSales: Number(raw['totalSales'] ?? raw['totalProfit'] ?? 0),
      realizedRevenue: Number(raw['realizedRevenue'] ?? raw['totalProfit'] ?? 0),
      revenueInProgress: Number(raw['revenueInProgress'] ?? 0),
      catalogValue,
      totalProducts,
      activeProducts,
      totalCategories: Number(raw['totalCategories'] ?? 0),
      totalOrders: Number(raw['totalOrders'] ?? 0),
      pendingOrders: Number(raw['pendingOrders'] ?? 0),
    };
  }

  private computeCatalogValue(products: IProduct[]): number {
    return products
      .filter(p => p.active)
      .reduce((sum, product) => {
        const price = Number(product.price);
        const discount = product.discount_price != null ? Number(product.discount_price) : null;
        const effective = discount != null && discount < price ? discount : price;
        return sum + effective;
      }, 0);
  }

  getProfile(): Observable<IUser> {
    return this.http.get<IUser>(this.shopApi + 'me');
  }

  updateProfile(body: UpdateShopProfileBody): Observable<IUser> {
    return this.http.patch<IUser>(this.shopApi + 'me', body, httpOptions);
  }

  changePassword(body: ChangeShopPasswordBody): Observable<{message: string}> {
    return this.http.patch<{message: string}>(this.shopApi + 'me/password', body, httpOptions);
  }

  getCategories(): Observable<ICategory[]> {
    return this.http.get<ICategory[]>(this.shopApi + 'categories');
  }

  createCategory(body: CreateCategoryBody): Observable<ICategory> {
    return this.http.post<ICategory>(this.shopApi + 'categories', body, httpOptions);
  }

  updateCategory(id: number, body: UpdateCategoryBody): Observable<ICategory> {
    return this.http.patch<ICategory>(`${this.shopApi}categories/${id}`, body, httpOptions);
  }

  deleteCategory(id: number): Observable<{message: string}> {
    return this.http.delete<{message: string}>(`${this.shopApi}categories/${id}`);
  }

  getProducts(categoryId?: number): Observable<IProduct[]> {
    const query = categoryId != null ? `?categoryId=${categoryId}` : '';
    return this.http.get<IProduct[]>(this.shopApi + 'products' + query);
  }

  getProduct(id: number): Observable<IProduct> {
    return this.http.get<IProduct>(`${this.shopApi}products/${id}`);
  }

  createProduct(body: CreateProductBody): Observable<IProduct> {
    return this.http.post<IProduct>(this.shopApi + 'products', body, httpOptions);
  }

  updateProduct(id: number, body: UpdateProductBody): Observable<IProduct> {
    return this.http.patch<IProduct>(`${this.shopApi}products/${id}`, body, httpOptions);
  }

  deleteProduct(id: number): Observable<{message: string}> {
    return this.http.delete<{message: string}>(`${this.shopApi}products/${id}`);
  }

  uploadProductImage(id: number, file: File): Observable<IProduct> {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post<IProduct>(`${this.shopApi}products/${id}/image`, formData);
  }

  getOrders(): Observable<OrderListItem[]> {
    return this.http.get<OrderListItem[]>(this.shopApi + 'orders');
  }

  getOrder(id: number): Observable<OrderDetailResponse> {
    return this.http.get<OrderDetailResponse>(`${this.shopApi}orders/${id}`);
  }

  updateOrderStatus(id: number, body: UpdateOrderStatusBody): Observable<OrderDetailResponse> {
    return this.http.patch<OrderDetailResponse>(`${this.shopApi}orders/${id}/status`, body, httpOptions);
  }
}
