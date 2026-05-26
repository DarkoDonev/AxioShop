import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {AppUiService} from '../../_services/app-ui.service';
import {AuthService} from '../../_services/auth.service';
import {StorefrontContextService} from '../../_services/storefront-context.service';
import {TokenStorageService} from '../../_services/token-storage.service';
import {PushNotificationsService} from '../../_services/push-notifications.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {
  loginForm = new FormGroup({
    email: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    password: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
  });

  isLoggingIn = false;
  loginError = '';

  constructor(
    private authService: AuthService,
    private tokenStorageService: TokenStorageService,
    private router: Router,
    private route: ActivatedRoute,
    private shopContext: StorefrontContextService,
    readonly appUi: AppUiService,
    private pushNotificationsService: PushNotificationsService,
  ) {
  }

  ngOnInit(): void {
    if (this.tokenStorageService.hasRole('admin')) {
      void this.router.navigate(['/admin/dashboard']);
      return;
    }
    if (this.tokenStorageService.hasRole('shop')) {
      void this.router.navigate(['/shop/dashboard']);
      return;
    }
    if (this.tokenStorageService.isLoggedIn() && this.tokenStorageService.hasRole('customer')) {
      void this.router.navigate(this.shopContext.link());
    }
  }

  login() {
    this.loginError = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const shopSlug = this.shopSlug;
    if (!shopSlug) {
      this.loginError = this.appUi.ui.auth.login.failed;
      return;
    }

    const {email, password} = this.loginForm.getRawValue();
    this.isLoggingIn = true;

    this.authService.loginForShop(shopSlug, email, password).subscribe({
      next: response => {
        this.tokenStorageService.saveToken(response.accessToken);
        this.tokenStorageService.saveRefreshToken(response.refreshToken);
        this.tokenStorageService.saveUser({
          ...response.user,
          accessToken: response.accessToken,
        });
        this.isLoggingIn = false;
        this.navigateAfterLogin(shopSlug);
      },
      error: error => {
        this.loginError = this.resolveLoginError(error?.error?.message);
        this.isLoggingIn = false;
      },
    });
  }

  private get shopSlug(): string | null {
    return this.shopContext.slug ?? this.route.parent?.snapshot.paramMap.get('shopSlug') ?? null;
  }

  private navigateAfterLogin(shopSlug: string): void {
    if (this.tokenStorageService.hasRole('admin')) {
      void this.router.navigate(['/admin/dashboard']);
      return;
    }
    if (this.tokenStorageService.hasRole('shop')) {
      void this.router.navigate(['/shop/dashboard']);
      return;
    }

    this.tokenStorageService.saveShopSlug(shopSlug);
    void this.pushNotificationsService.syncWhenLoggedIn();
    const redirect = this.route.snapshot.queryParamMap.get('redirectURL');
    void this.router.navigateByUrl(redirect || this.shopContext.link().join('/'));
  }

  private resolveLoginError(message: string | undefined): string {
    const ui = this.appUi.ui.auth.login;
    if (message === 'account is not registered for this shop') {
      return ui.notForThisShop;
    }
    return message || ui.failed;
  }
}
