import {Injectable} from '@angular/core';
import {ActivatedRoute, ActivatedRouteSnapshot, Router} from '@angular/router';
import {BehaviorSubject, Observable} from 'rxjs';
import {tap} from 'rxjs/operators';
import {StoreInfoResponse} from '@shared/api/StoreController-types';
import {StoreService} from './store.service';
import {StorefrontLabelsService} from './storefront-labels.service';
import {slugFromPath, storefrontLink} from '../_utils/storefront-path';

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
    private router: Router,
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

  setSlug(slug: string): void {
    this.slugSubject.next(slug);
  }

  loadShop(slug: string): Observable<StoreInfoResponse> {
    this.setSlug(slug);
    return this.storeService.getStoreInfo(slug).pipe(
      tap(info => {
        this.slugSubject.next(slug);
        this.shopSubject.next(info);
        this.labelsService.setFromStoreInfo(info);
      }),
    );
  }

  slugFromRoute(route?: ActivatedRoute | ActivatedRouteSnapshot | null): string | null {
    let current: ActivatedRoute | ActivatedRouteSnapshot | null = route ?? null;
    while (current) {
      const paramMap = current instanceof ActivatedRouteSnapshot
        ? current.paramMap
        : current.snapshot.paramMap;
      const slug = paramMap.get('shopSlug');
      if (slug) {
        return slug;
      }
      current = current.parent;
    }
    return null;
  }

  resolveSlug(route?: ActivatedRoute | ActivatedRouteSnapshot | null): string | null {
    return this.slug ?? this.slugFromRoute(route) ?? this.slugFromUrl();
  }

  link(...segments: string[]): string[] {
    const slug = this.resolveSlug();
    if (!slug) {
      return segments.length ? ['/', ...segments] : ['/'];
    }
    return storefrontLink(slug, ...segments);
  }

  private slugFromUrl(): string | null {
    return slugFromPath(this.router.url);
  }

  clear(): void {
    this.slugSubject.next(null);
    this.shopSubject.next(null);
  }
}
