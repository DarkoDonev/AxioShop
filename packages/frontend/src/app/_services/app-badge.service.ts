import {Inject, Injectable, OnDestroy, PLATFORM_ID} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {Subscription} from 'rxjs';
import {PendingOrdersBadgeService} from './pending-orders-badge.service';

@Injectable({
  providedIn: 'root',
})
export class AppBadgeService implements OnDestroy {
  private subscription?: Subscription;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    pendingOrdersBadge: PendingOrdersBadgeService,
  ) {
    this.subscription = pendingOrdersBadge.count$.subscribe(count => this.apply(count));
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  private apply(count: number): void {
    if (!this.isBrowser() || !this.supportsBadging()) {
      return;
    }

    const safeCount = Math.max(0, Math.floor(count));
    const nav = navigator as Navigator & {
      setAppBadge?: (contents?: number) => Promise<void>;
    };

    if (safeCount > 0) {
      nav.setAppBadge?.(safeCount).catch(() => undefined);
    } else {
      nav.setAppBadge?.(0).catch(() => undefined);
    }
  }

  private supportsBadging(): boolean {
    return 'setAppBadge' in navigator;
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }
}
