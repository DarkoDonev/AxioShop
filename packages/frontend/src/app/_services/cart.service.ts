import {Injectable} from '@angular/core';
import {BehaviorSubject, Subject} from 'rxjs';
import {IProduct} from '@shared/db-models/IProduct';
import {IProductSize} from '@shared/db-models/IProductSize';
import {StoreService} from './store.service';
import {StorefrontContextService} from './storefront-context.service';

export interface CartLine {
  product: IProduct;
  quantity: number;
  product_size_id?: number | null;
  size_label?: string | null;
}

export interface CartAddEvent {
  product: IProduct;
  quantityAdded: number;
  lineQuantity: number;
  product_size_id?: number | null;
  size_label?: string | null;
}

export interface CartAddOptions {
  silent?: boolean;
  product_size_id?: number | null;
  size_label?: string | null;
}

type StoredCartLine = {
  productId: number;
  quantity: number;
  product_size_id?: number | null;
  size_label?: string | null;
};

export function cartLineKey(line: Pick<CartLine, 'product' | 'product_size_id'>): string {
  return `${line.product.id}:${line.product_size_id ?? 0}`;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly linesSubject = new BehaviorSubject<CartLine[]>([]);
  private readonly addedSubject = new Subject<CartAddEvent>();
  private currentShopId: number | null = null;

  readonly lines$ = this.linesSubject.asObservable();
  readonly addedToCart$ = this.addedSubject.asObservable();

  constructor(
    private storeService: StoreService,
    private shopContext: StorefrontContextService,
  ) {
  }

  get lines(): CartLine[] {
    return this.linesSubject.value;
  }

  get itemCount(): number {
    return this.lines.reduce((sum, line) => sum + line.quantity, 0);
  }

  get subtotal(): number {
    return this.lines.reduce((sum, line) => {
      return sum + this.storeService.effectivePrice(line.product) * line.quantity;
    }, 0);
  }

  onShopContextReady(): void {
    const shopId = this.shopContext.shopId;
    if (shopId == null) {
      this.currentShopId = null;
      this.linesSubject.next([]);
      return;
    }
    if (this.currentShopId === shopId) {
      return;
    }
    this.currentShopId = shopId;
    this.linesSubject.next([]);
  }

  addProduct(product: IProduct, quantity = 1, options?: CartAddOptions): void {
    this.assertShopCart();
    const qty = Math.max(1, Math.floor(quantity));
    const productSizeId = options?.product_size_id ?? null;
    const sizeLabel = options?.size_label ?? null;

    if ((product.sizes?.length ?? 0) > 0 && productSizeId == null) {
      return;
    }

    const maxQty = this.maxQuantityFor(product, productSizeId);
    const key = cartLineKey({product, product_size_id: productSizeId});
    const existing = this.lines.find(line => cartLineKey(line) === key);
    const lineQuantity = Math.min(maxQty, existing ? existing.quantity + qty : qty);
    const quantityAdded = existing ? lineQuantity - existing.quantity : lineQuantity;

    const next = existing
      ? this.lines.map(line =>
        cartLineKey(line) === key
          ? {...line, quantity: lineQuantity}
          : line,
      )
      : [...this.lines, {
        product,
        quantity: lineQuantity,
        product_size_id: productSizeId,
        size_label: sizeLabel,
      }];

    this.persist(next);

    if (!options?.silent && quantityAdded > 0) {
      this.addedSubject.next({
        product,
        quantityAdded,
        lineQuantity,
        product_size_id: productSizeId,
        size_label: sizeLabel,
      });
    }
  }

  setQuantity(lineKey: string, quantity: number): void {
    this.assertShopCart();
    const line = this.lines.find(entry => cartLineKey(entry) === lineKey);
    if (!line) {
      return;
    }

    const qty = Math.floor(quantity);
    if (qty < 1) {
      this.removeLine(lineKey);
      return;
    }

    const capped = Math.min(qty, this.maxQuantityFor(line.product, line.product_size_id ?? null));
    const next = this.lines.map(entry =>
      cartLineKey(entry) === lineKey ? {...entry, quantity: capped} : entry,
    );
    this.persist(next);
  }

  removeLine(lineKey: string): void {
    this.assertShopCart();
    this.persist(this.lines.filter(line => cartLineKey(line) !== lineKey));
  }

  clear(): void {
    this.persist([]);
  }

  maxQuantityFor(product: IProduct, productSizeId: number | null): number {
    if (productSizeId != null && product.sizes?.length) {
      const size = product.sizes.find(entry => entry.id === productSizeId);
      return size ? Math.max(0, size.stock) : 0;
    }
    return 9999;
  }

  findSize(product: IProduct, productSizeId: number | null): IProductSize | null {
    if (productSizeId == null || !product.sizes?.length) {
      return null;
    }
    return product.sizes.find(entry => entry.id === productSizeId) ?? null;
  }

  hydrate(products: IProduct[]): void {
    const shopId = this.shopContext.shopId;
    if (shopId == null) {
      return;
    }
    this.currentShopId = shopId;

    const raw = localStorage.getItem(this.storageKey(shopId));
    if (!raw) {
      return;
    }

    try {
      const saved = JSON.parse(raw) as StoredCartLine[];
      const productById = new Map(products.map(product => [product.id!, product]));
      const lines: CartLine[] = [];

      for (const entry of saved) {
        const product = productById.get(entry.productId);
        if (!product) {
          continue;
        }

        const productSizeId = entry.product_size_id ?? null;
        const hasSizes = (product.sizes?.length ?? 0) > 0;

        if (hasSizes && productSizeId == null) {
          continue;
        }

        if (productSizeId != null) {
          const size = product.sizes?.find(row => row.id === productSizeId);
          if (!size) {
            continue;
          }
          const quantity = Math.min(Math.max(1, entry.quantity), size.stock);
          if (quantity < 1) {
            continue;
          }
          lines.push({
            product,
            quantity,
            product_size_id: productSizeId,
            size_label: size.size_label,
          });
          continue;
        }

        lines.push({
          product,
          quantity: Math.max(1, entry.quantity),
          product_size_id: null,
          size_label: null,
        });
      }

      this.linesSubject.next(lines);
      this.persist(lines);
    } catch {
      localStorage.removeItem(this.storageKey(shopId));
    }
  }

  private assertShopCart(): void {
    const shopId = this.shopContext.shopId;
    if (shopId == null) {
      throw new Error('shop context is required for cart operations');
    }
    if (this.currentShopId !== shopId) {
      this.currentShopId = shopId;
      this.linesSubject.next([]);
    }
  }

  private storageKey(shopId: number): string {
    return `axioshop_cart_${shopId}`;
  }

  private persist(lines: CartLine[]): void {
    const shopId = this.shopContext.shopId;
    if (shopId == null) {
      return;
    }
    this.linesSubject.next(lines);
    const payload: StoredCartLine[] = lines.map(line => ({
      productId: line.product.id!,
      quantity: line.quantity,
      product_size_id: line.product_size_id ?? null,
      size_label: line.size_label ?? null,
    }));
    localStorage.setItem(this.storageKey(shopId), JSON.stringify(payload));
  }
}
