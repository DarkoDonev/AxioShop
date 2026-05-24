import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable} from 'rxjs';
import {tap} from 'rxjs/operators';
import {StoreInfoResponse} from '@shared/api/StoreController-types';
import {StoreService} from './store.service';
import {StorefrontLabelsService} from './storefront-labels.service';

@Injectable({
  providedIn: 'root',
})
export class StorefrontContextService {
  private readonly slugSubject = new BehaviorSubject<string | null>(null);
  private readonly shopSubject = new BehaviorSubject<StoreInfoResponse | null>(null);

  readonly slug$ = this.slugSubject.asObservable();
  readonly shop$ = this.shopSubject.asObservable();

  constructor(
    private storeService: StoreService,
    private labelsService: StorefrontLabelsService,
  ) {
  }

  get slug(): string | null {
    return this.slugSubject.value;
  }

  get shop(): StoreInfoResponse | null {
    return this.shopSubject.value;
  }

  get shopId(): number | null {
    return this.shop?.shopId ?? null;
  }

  loadShop(slug: string): Observable<StoreInfoResponse> {
    return this.storeService.getStoreInfo(slug).pipe(
      tap(info => {
        this.slugSubject.next(slug);
        this.shopSubject.next(info);
        this.labelsService.setFromStoreInfo(info);
      }),
    );
  }

  link(...segments: string[]): string[] {
    const slug = this.slug;
    if (!slug) {
      return segments;
    }
    return ['/s', slug, ...segments.filter(Boolean)];
  }

  clear(): void {
    this.slugSubject.next(null);
    this.shopSubject.next(null);
  }
}
