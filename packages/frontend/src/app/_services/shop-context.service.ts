import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable} from 'rxjs';
import {tap} from 'rxjs/operators';
import {ShopContextResponse} from '@shared/api/ShopController-types';
import {ShopService} from './shop.service';

@Injectable({
  providedIn: 'root',
})
export class ShopContextService {
  private readonly contextSubject = new BehaviorSubject<ShopContextResponse | null>(null);
  readonly context$ = this.contextSubject.asObservable();

  constructor(private shopService: ShopService) {
  }

  get snapshot(): ShopContextResponse | null {
    return this.contextSubject.value;
  }

  load(force = false): Observable<ShopContextResponse> {
    if (!force && this.contextSubject.value) {
      return new Observable(subscriber => {
        subscriber.next(this.contextSubject.value!);
        subscriber.complete();
      });
    }
    return this.shopService.getContext().pipe(
      tap(ctx => this.contextSubject.next(ctx)),
    );
  }

  refresh(): Observable<ShopContextResponse> {
    return this.load(true);
  }

  patchContext(ctx: ShopContextResponse): void {
    this.contextSubject.next(ctx);
  }
}
