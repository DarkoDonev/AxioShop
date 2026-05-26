import {Component} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {AppUiService} from '../../_services/app-ui.service';
import {AuthService} from '../../_services/auth.service';
import {StorefrontContextService} from '../../_services/storefront-context.service';
import {TokenStorageService} from '../../_services/token-storage.service';
import {passwordMatchValidator} from '../../utils/form-validators';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  registrationForm = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    surname: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    email: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    password: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(8)]}),
    repeat_password: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    mobile_phone: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
  }, {validators: [passwordMatchValidator]});

  isRegistering = false;
  registrationMessage = '';
  registrationError = '';

  constructor(
    private authService: AuthService,
    private tokenStorageService: TokenStorageService,
    private router: Router,
    private route: ActivatedRoute,
    private shopContext: StorefrontContextService,
    readonly appUi: AppUiService,
  ) {
  }

  registerCustomer() {
    this.registrationMessage = '';
    this.registrationError = '';

    if (this.registrationForm.invalid) {
      this.registrationForm.markAllAsTouched();
      return;
    }

    const shopSlug = this.shopContext.slug ?? this.route.parent?.snapshot.paramMap.get('shopSlug');
    if (!shopSlug) {
      this.registrationError = this.appUi.ui.auth.register.failed;
      return;
    }

    this.isRegistering = true;
    const {repeat_password, ...user} = this.registrationForm.getRawValue();
    this.authService.registerForShop(shopSlug, {user}).subscribe({
      next: response => {
        this.tokenStorageService.saveToken(response.accessToken);
        this.tokenStorageService.saveRefreshToken(response.refreshToken);
        this.tokenStorageService.saveUser({
          ...response.user,
          accessToken: response.accessToken,
        });
        this.tokenStorageService.saveShopSlug(shopSlug);
        this.registrationMessage = this.appUi.ui.auth.register.success;
        this.isRegistering = false;
        this.router.navigate(this.shopContext.link());
      },
      error: error => {
        this.registrationError = error?.error?.message || this.appUi.ui.auth.register.failed;
        this.isRegistering = false;
      },
    });
  }
}
