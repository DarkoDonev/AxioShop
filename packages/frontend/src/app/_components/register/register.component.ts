import {Component} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {AppUiService} from '../../_services/app-ui.service';
import {AuthService} from '../../_services/auth.service';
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

    this.isRegistering = true;
    const {repeat_password, ...user} = this.registrationForm.getRawValue();
    this.authService.register({
      user,
    }).subscribe({
      next: () => {
        this.registrationMessage = this.appUi.ui.auth.register.success;
        this.registrationForm.reset();
        this.isRegistering = false;
      },
      error: error => {
        this.registrationError = error?.error?.message || this.appUi.ui.auth.register.failed;
        this.isRegistering = false;
      },
    });
  }
}
