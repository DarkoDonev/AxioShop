import {Inject, Injectable, PLATFORM_ID} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {SwPush} from '@angular/service-worker';
import {firstValueFrom} from 'rxjs';
import {PushNotificationsApiService} from './push-notifications-api.service';
import {PushSubscriptionBody} from '@shared/api/push-notification-controller-types';
import {TokenStorageService} from './token-storage.service';
import {environment} from 'src/environments/environment';
import {PendingOrdersBadgeService} from './pending-orders-badge.service';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationsService {
  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private swPush: SwPush,
    private pushApi: PushNotificationsApiService,
    private tokenStorage: TokenStorageService,
    private pendingOrdersBadge: PendingOrdersBadgeService,
  ) {
    if (!isPlatformBrowser(this.platformId) || !this.swPush.isEnabled) {
      return;
    }

    this.swPush.messages.subscribe(() => {
      this.pendingOrdersBadge.refresh();
    });
  }

  async syncWhenLoggedIn(): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || !this.swPush.isEnabled) {
      return;
    }

    if (!this.tokenStorage.isLoggedIn()) {
      return;
    }

    await this.ensureSubscription();
    this.pendingOrdersBadge.refresh();
  }

  private async ensureSubscription(): Promise<void> {
    let subscription = await firstValueFrom(this.swPush.subscription);

    if (!subscription) {
      try {
        subscription = await this.swPush.requestSubscription({
          serverPublicKey: environment.vapidPublicKey,
        });
      } catch (error) {
        console.warn('Push notifications are not permitted.', error);
        return;
      }
    }

    if (subscription) {
      await firstValueFrom(this.pushApi.subscribe(this.toBody(subscription)));
    }
  }

  private toBody(subscription: PushSubscription): PushSubscriptionBody {
    const json = subscription.toJSON();
    return {
      endpoint: subscription.endpoint,
      expirationTime: json.expirationTime ?? null,
      keys: {
        p256dh: json.keys?.['p256dh'] || '',
        auth: json.keys?.['auth'] || '',
      },
    };
  }
}
