import {Injectable} from '@angular/core';
import {BehaviorSubject, Subject} from 'rxjs';
import {IProduct} from '@shared/db-models/IProduct';
import {StoreService} from './store.service';

export interface CartLine {
  product: IProduct;
  quantity: number;
}

export interface CartAddEvent {
  product: IProduct;
  quantityAdded: number;
  lineQuantity: number;
}

const STORAGE_KEY = 'axioshop_cart';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly linesSubject = new BehaviorSubject<CartLine[]>(this.readStorage());
  private readonly addedSubject = new Subject<CartAddEvent>();
  readonly lines$ = this.linesSubject.asObservable();
  readonly addedToCart$ = this.addedSubject.asObservable();

  constructor(private storeService: StoreService) {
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

  addProduct(product: IProduct, quantity = 1, options?: {silent?: boolean}): void {
    const qty = Math.max(1, Math.floor(quantity));
    const existing = this.lines.find(line => line.product.id === product.id);
    const lineQuantity = existing ? existing.quantity + qty : qty;
    const next = existing
      ? this.lines.map(line =>
        line.product.id === product.id
          ? {...line, quantity: lineQuantity}
          : line,
      )
      : [...this.lines, {product, quantity: qty}];
    this.persist(next);

    if (!options?.silent) {
      this.addedSubject.next({product, quantityAdded: qty, lineQuantity});
    }
  }

  setQuantity(productId: number, quantity: number): void {
    const qty = Math.floor(quantity);
    if (qty < 1) {
      this.removeProduct(productId);
      return;
    }
    const next = this.lines.map(line =>
      line.product.id === productId ? {...line, quantity: qty} : line,
    );
    this.persist(next);
  }

  removeProduct(productId: number): void {
    this.persist(this.lines.filter(line => line.product.id !== productId));
  }

  clear(): void {
    this.persist([]);
  }

  private persist(lines: CartLine[]): void {
    this.linesSubject.next(lines);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines.map(line => ({
      productId: line.product.id,
      quantity: line.quantity,
    }))));
  }

  private readStorage(): CartLine[] {
    return [];
  }

  hydrate(products: IProduct[]): void {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }

    try {
      const saved = JSON.parse(raw) as Array<{productId: number; quantity: number}>;
      const productById = new Map(products.map(product => [product.id!, product]));
      const lines = saved
        .map(entry => {
          const product = productById.get(entry.productId);
          if (!product) {
            return null;
          }
          return {product, quantity: Math.max(1, entry.quantity)} as CartLine;
        })
        .filter((line): line is CartLine => line != null);
      this.linesSubject.next(lines);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
}
