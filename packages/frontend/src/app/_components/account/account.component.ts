import {Component} from '@angular/core';
import {AppUiService} from '../../_services/app-ui.service';
import {TokenStorageService} from '../../_services/token-storage.service';

@Component({
  selector: 'app-account',
  templateUrl: './account.component.html',
})
export class AccountComponent {
  constructor(
    private tokenStorageService: TokenStorageService,
    readonly appUi: AppUiService,
  ) {
  }

  get user() {
    return this.tokenStorageService.getUser();
  }
}

