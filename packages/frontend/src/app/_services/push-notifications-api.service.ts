import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from 'src/environments/environment';
import {
  PendingOrdersBadgeResponse,
  PushPublicKeyResponse,
  PushSubscriptionBody,
} from '@shared/api/push-notification-controller-types';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationsApiService {
  private readonly url = environment.apiUrl + '/push-subscriptions';

  constructor(private http: HttpClient) {
  }

  getPublicKey() {
    return this.http.get<PushPublicKeyResponse>(`${this.url}/public-key`);
  }

  subscribe(body: PushSubscriptionBody) {
    return this.http.post<{status: string}>(`${this.url}/subscribe`, body);
  }

  getShopPendingCount() {
    return this.http.get<PendingOrdersBadgeResponse>(`${this.url}/shop/pending-count`);
  }
}
