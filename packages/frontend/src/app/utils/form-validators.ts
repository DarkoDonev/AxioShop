import {AbstractControl, ValidationErrors} from '@angular/forms';

export const passwordMatchValidator = (control: AbstractControl): ValidationErrors | null => {
  return fieldsMatchValidator('password', 'repeat_password')(control);
};

export const newPasswordMatchValidator = (control: AbstractControl): ValidationErrors | null => {
  return fieldsMatchValidator('new_password', 'repeat_password')(control);
};

export const ownerPasswordMatchValidator = (control: AbstractControl): ValidationErrors | null => {
  return fieldsMatchValidator('owner_password', 'owner_repeat_password')(control);
};

const fieldsMatchValidator = (passwordField: string, repeatField: string) => (control: AbstractControl): ValidationErrors | null => {
  const password = control.get(passwordField)?.value;
  const repeatPassword = control.get(repeatField)?.value;

  if (!password || !repeatPassword) {
    return null;
  }

  return password === repeatPassword ? null : {passwordMismatch: true};
};
