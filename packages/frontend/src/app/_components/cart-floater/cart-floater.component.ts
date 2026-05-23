import {Component, OnDestroy} from '@angular/core';
import {Subscription} from 'rxjs';
import {StorefrontLabels} from '@shared/data/storefront-labels';
import {CartService} from '../../_services/cart.service';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';

@Component({
  selector: 'app-cart-floater',
  templateUrl: './cart-floater.component.html',
})
export class CartFloaterComponent implements OnDestroy {
  itemCount = 0;
  bump = false;
  private subscriptions = new Subscription();

  constructor(
    private cartService: CartService,
    private labelsService: StorefrontLabelsService,
  ) {
    this.itemCount = this.cartService.itemCount;
    this.subscriptions.add(
      this.cartService.lines$.subscribe(() => {
        this.itemCount = this.cartService.itemCount;
      }),
    );
    this.subscriptions.add(
      this.cartService.addedToCart$.subscribe(() => {
        this.triggerBump();
      }),
    );
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private triggerBump(): void {
    this.bump = false;
    requestAnimationFrame(() => {
      this.bump = true;
      setTimeout(() => this.bump = false, 600);
    });
  }
}
