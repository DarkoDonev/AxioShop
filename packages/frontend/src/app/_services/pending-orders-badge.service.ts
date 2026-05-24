import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable, of} from 'rxjs';
import {catchError, tap} from 'rxjs/operators';
import {PushNotificationsApiService} from './push-notifications-api.service';
import {TokenStorageService} from './token-storage.service';

@Injectable({
  providedIn: 'root',
})
export class PendingOrdersBadgeService {
  private readonly countSubject = new BehaviorSubject<number>(0);

  readonly count$: Observable<number> = this.countSubject.asObservable();

  constructor(
    private pushApi: PushNotificationsApiService,
    private tokenStorage: TokenStorageService,
  ) {
  }

  refresh(): void {
    if (!this.tokenStorage.hasRole('shop')) {
      this.countSubject.next(0);
      return;
    }

    this.pushApi.getShopPendingCount().pipe(
      tap(response => this.countSubject.next(response.count)),
      catchError(() => {
        this.countSubject.next(0);
        return of({count: 0});
      }),
    ).subscribe();
  }
}
