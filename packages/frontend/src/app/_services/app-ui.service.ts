import {Injectable} from '@angular/core';
import {APP_UI, AppUi} from '@shared/data/app-ui';
import {OrderStatus} from '@shared/db-models/IOrder';

@Injectable({
  providedIn: 'root',
})
export class AppUiService {
  readonly ui: AppUi = APP_UI;

  orderStatusLabel(status: OrderStatus): string {
    return this.ui.orderStatus[status] ?? status;
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('mk-MK', {style: 'currency', currency: 'MKD'}).format(value ?? 0);
  }
}
