import {Component, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {Subscription, switchMap, tap} from 'rxjs';
import {StorefrontContextService} from '../../_services/storefront-context.service';
import {CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {TokenStorageService} from '../../_services/token-storage.service';

@Component({
  selector: 'app-storefront-shell',
  template: '<router-outlet></router-outlet>',
})
export class StorefrontShellComponent implements OnInit, OnDestroy {
  private subscription?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private shopContext: StorefrontContextService,
    private cartService: CartService,
    private storeService: StoreService,
    private tokenStorage: TokenStorageService,
  ) {
  }

  ngOnInit(): void {
    this.subscription = this.route.paramMap.pipe(
      switchMap(params => {
        const slug = params.get('shopSlug')!;
        return this.shopContext.loadShop(slug).pipe(
          tap(info => this.ensureShopScopedAuth(info.shopId)),
          switchMap(() => this.storeService.getProducts(slug)),
        );
      }),
    ).subscribe({
      next: products => {
        this.cartService.onShopContextReady();
        this.cartService.hydrate(products);
      },
      error: () => this.shopContext.clear(),
    });
  }

  private ensureShopScopedAuth(expectedShopId: number): void {
    const tokenShopId = this.tokenStorage.getTokenShopId();
    if (tokenShopId == null) {
      return;
    }
    if (tokenShopId !== expectedShopId) {
      this.tokenStorage.signOut();
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
