import {Component, HostListener, OnDestroy} from '@angular/core';
import {Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {StorefrontLabels} from '@shared/data/storefront-labels';
import {CartAddEvent, CartService} from '../../_services/cart.service';
import {StoreService} from '../../_services/store.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {StorefrontContextService} from '../../_services/storefront-context.service';

@Component({
  selector: 'app-cart-added-modal',
  templateUrl: './cart-added-modal.component.html',
})
export class CartAddedModalComponent implements OnDestroy {
  visible = false;
  animatingIn = false;
  lastAdd: CartAddEvent | null = null;
  private subscription: Subscription;

  constructor(
    private cartService: CartService,
    private storeService: StoreService,
    private labelsService: StorefrontLabelsService,
    private router: Router,
    private shopContext: StorefrontContextService,
  ) {
    this.subscription = this.cartService.addedToCart$.subscribe(event => {
      this.open(event);
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  get productName(): string {
    return this.lastAdd?.product.name ?? '';
  }

  get imageUrl(): string | null {
    if (!this.lastAdd) {
      return null;
    }
    return this.storeService.getProductImageUrl(this.lastAdd.product.image_path);
  }

  get unitPrice(): string {
    if (!this.lastAdd) {
      return '';
    }
    return this.storeService.formatPrice(this.storeService.effectivePrice(this.lastAdd.product));
  }

  get cartSubtotal(): string {
    return this.storeService.formatPrice(this.cartService.subtotal);
  }

  open(event: CartAddEvent): void {
    this.lastAdd = event;
    this.visible = true;
    this.animatingIn = false;
    requestAnimationFrame(() => {
      this.animatingIn = true;
    });
  }

  close(): void {
    this.animatingIn = false;
    setTimeout(() => {
      this.visible = false;
      this.lastAdd = null;
    }, 200);
  }

  continueShopping(): void {
    this.close();
  }

  viewBag(): void {
    this.close();
    this.router.navigate(this.shopContext.link('cart'));
  }

  goToCheckout(): void {
    this.close();
    this.router.navigate(this.shopContext.link('checkout'));
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('cart-added-backdrop')) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.visible) {
      this.close();
    }
  }
}
