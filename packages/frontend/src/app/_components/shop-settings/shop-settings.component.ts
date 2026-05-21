import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {ShopService} from '../../_services/shop.service';
import {TokenStorageService} from '../../_services/token-storage.service';
import {IUser} from '@shared/db-models/IUser';
import {newPasswordMatchValidator} from '../../utils/form-validators';

@Component({
  selector: 'app-shop-settings',
  templateUrl: './shop-settings.component.html',
})
export class ShopSettingsComponent implements OnInit {
  profile: IUser | null = null;
  isLoadingProfile = true;
  isSavingProfile = false;
  isSavingPassword = false;
  profileError = '';
  profileMessage = '';
  passwordError = '';
  passwordMessage = '';

  securityTips = [
    {title: 'Strong passwords', text: 'Use at least 8 characters with a mix of letters and numbers.'},
    {title: 'Unique email', text: 'Your login email must be unique across all platform users.'},
    {title: 'Stay secure', text: 'Change your password if you suspect unauthorized access.'},
  ];

  profileForm = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    surname: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    email: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    mobile_phone: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
  });

  passwordForm = new FormGroup({
    current_password: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    new_password: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(8)]}),
    repeat_password: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
  }, {validators: [newPasswordMatchValidator]});

  constructor(
    private shopService: ShopService,
    private tokenStorage: TokenStorageService,
  ) {
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  get displayName(): string {
    if (!this.profile) {
      return 'Shop';
    }
    return `${this.profile.name} ${this.profile.surname}`.trim();
  }

  get initials(): string {
    if (!this.profile) {
      return 'S';
    }
    return `${this.profile.name?.charAt(0) || ''}${this.profile.surname?.charAt(0) || ''}`.toUpperCase();
  }

  loadProfile(): void {
    this.isLoadingProfile = true;
    this.profileError = '';
    this.shopService.getProfile().subscribe({
      next: user => {
        this.profile = user;
        this.profileForm.patchValue({
          name: user.name,
          surname: user.surname,
          email: user.email,
          mobile_phone: user.mobile_phone,
        });
        this.isLoadingProfile = false;
      },
      error: err => {
        this.profileError = err?.error?.message || 'Failed to load profile.';
        this.isLoadingProfile = false;
      },
    });
  }

  saveProfile(): void {
    this.profileMessage = '';
    this.profileError = '';

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSavingProfile = true;
    this.shopService.updateProfile(this.profileForm.getRawValue()).subscribe({
      next: user => {
        this.profile = user;
        const stored = this.tokenStorage.getUser();
        this.tokenStorage.saveUser({
          ...stored,
          ...user,
          accessToken: stored.accessToken,
        });
        this.profileMessage = 'Profile updated successfully.';
        this.isSavingProfile = false;
      },
      error: err => {
        this.profileError = err?.error?.message || 'Failed to update profile.';
        this.isSavingProfile = false;
      },
    });
  }

  changePassword(): void {
    this.passwordMessage = '';
    this.passwordError = '';

    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const {current_password, new_password} = this.passwordForm.getRawValue();
    this.isSavingPassword = true;

    this.shopService.changePassword({current_password, new_password}).subscribe({
      next: () => {
        this.passwordMessage = 'Password changed successfully.';
        this.passwordForm.reset();
        this.isSavingPassword = false;
      },
      error: err => {
        this.passwordError = err?.error?.message || 'Failed to change password.';
        this.isSavingPassword = false;
      },
    });
  }
}
