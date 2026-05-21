import {Component} from '@angular/core';
import {TokenStorageService} from '../../_services/token-storage.service';

@Component({
  selector: 'app-account',
  templateUrl: './account.component.html',
})
export class AccountComponent {
  constructor(private tokenStorageService: TokenStorageService) {
  }

  get user() {
    return this.tokenStorageService.getUser();
  }
}

