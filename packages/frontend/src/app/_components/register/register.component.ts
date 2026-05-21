import {Component} from '@angular/core';
import {AbstractControl, FormControl, FormGroup, ValidationErrors, Validators} from '@angular/forms';
import {AuthService} from '../../_services/auth.service';

const passwordMatchValidator = (control: AbstractControl): ValidationErrors | null => {
  const password = control.get('password')?.value;
  const repeatPassword = control.get('repeat_password')?.value;

  if (!password || !repeatPassword) {
    return null;
  }

  return password === repeatPassword ? null : {passwordMismatch: true};
};

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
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

  constructor(private authService: AuthService) {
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
        this.registrationMessage = 'Your customer account has been created.';
        this.registrationForm.reset();
        this.isRegistering = false;
      },
      error: error => {
        this.registrationError = error?.error?.message || 'Registration failed. Please try again.';
        this.isRegistering = false;
      },
    });
  }
}
