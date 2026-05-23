import {Component} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {AppUiService} from '../../_services/app-ui.service';
import {AuthService} from '../../_services/auth.service';
import {TokenStorageService} from '../../_services/token-storage.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
})
export class LoginComponent {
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
    readonly appUi: AppUiService,
  ) {
  }

  login() {
    this.loginError = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const {email, password} = this.loginForm.getRawValue();
    this.isLoggingIn = true;

    this.authService.login(email, password).subscribe({
      next: response => {
        this.tokenStorageService.saveToken(response.accessToken);
        this.tokenStorageService.saveRefreshToken(response.refreshToken);
        this.tokenStorageService.saveUser({
          ...response.user,
          accessToken: response.accessToken,
        });
        this.isLoggingIn = false;
        this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('redirectURL') || this.getHomePath());
      },
      error: error => {
        this.loginError = error?.error?.message || this.appUi.ui.auth.login.failed;
        this.isLoggingIn = false;
      },
    });
  }

  private getHomePath() {
    if (this.tokenStorageService.hasRole('admin')) {
      return '/admin/dashboard';
    }
    if (this.tokenStorageService.hasRole('shop')) {
      return '/shop/dashboard';
    }
    return '/';
  }
}
