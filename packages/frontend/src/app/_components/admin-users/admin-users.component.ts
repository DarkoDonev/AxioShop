import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {forkJoin} from 'rxjs';
import {AppUiService} from '../../_services/app-ui.service';
import {AdminService} from '../../_services/admin.service';
import {TokenStorageService} from '../../_services/token-storage.service';
import {AdminStatsResponse} from '@shared/api/AdminController-types';
import {IUser} from '@shared/db-models/IUser';
import {UserRoleName} from '@shared/data/user-roles';
import {passwordMatchValidator} from '../../utils/form-validators';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
})
export class AdminUsersComponent implements OnInit {
  allUsers: IUser[] = [];
  roleFilter: UserRoleName | null = null;
  stats: AdminStatsResponse | null = null;
  isLoading = true;
  isCreating = false;
  deletingUserId: number | null = null;
  userToDelete: IUser | null = null;
  loadError = '';
  createMessage = '';
  createError = '';
  deleteError = '';

  shopUserForm = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    surname: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    email: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    password: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(8)]}),
    repeat_password: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    mobile_phone: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
  }, {validators: [passwordMatchValidator]});

  constructor(
    private adminService: AdminService,
    private tokenStorage: TokenStorageService,
    private route: ActivatedRoute,
    readonly appUi: AppUiService,
  ) {
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const role = params.get('role');
      this.roleFilter = role === 'admin' || role === 'shop' || role === 'customer' ? role : null;
    });
    this.loadPage();
  }

  get displayedUsers(): IUser[] {
    if (!this.roleFilter) {
      return this.allUsers;
    }
    return this.allUsers.filter(user => this.getUserRoles(user).includes(this.roleFilter!));
  }

  get roleFilterLabel(): string | null {
    if (!this.roleFilter) {
      return null;
    }
    return this.getRoleLabel(this.roleFilter);
  }

  get currentUserId(): number | undefined {
    return this.tokenStorage.getUser()?.id;
  }

  get deletableCount(): number {
    return this.allUsers.filter(user => this.canDelete(user)).length;
  }

  loadPage(): void {
    this.isLoading = true;
    this.loadError = '';
    this.deleteError = '';

    forkJoin({
      stats: this.adminService.getStats(),
      users: this.adminService.getUsers(),
    }).subscribe({
      next: ({stats, users}) => {
        this.stats = stats;
        this.allUsers = users;
        this.isLoading = false;
      },
      error: err => {
        this.loadError = err?.error?.message || this.appUi.ui.admin.users.loadFailed;
        this.isLoading = false;
      },
    });
  }

  createShopUser(): void {
    this.createMessage = '';
    this.createError = '';

    if (this.shopUserForm.invalid) {
      this.shopUserForm.markAllAsTouched();
      return;
    }

    this.isCreating = true;
    const {repeat_password, ...user} = this.shopUserForm.getRawValue();

    this.adminService.createShopUser(user).subscribe({
      next: () => {
        this.createMessage = 'Shop account created successfully.';
        this.shopUserForm.reset();
        this.isCreating = false;
        this.loadPage();
      },
      error: err => {
        this.createError = err?.error?.message || this.appUi.ui.admin.users.createFailed;
        this.isCreating = false;
      },
    });
  }

  openDeleteModal(user: IUser): void {
    if (!user.id || !this.canDelete(user)) {
      return;
    }
    this.userToDelete = user;
  }

  closeDeleteModal(): void {
    if (this.deletingUserId !== null) {
      return;
    }
    this.userToDelete = null;
  }

  confirmDelete(): void {
    const user = this.userToDelete;
    if (!user?.id) {
      return;
    }

    this.deletingUserId = user.id;
    this.deleteError = '';
    this.adminService.deleteUser(user.id).subscribe({
      next: () => {
        this.deletingUserId = null;
        this.userToDelete = null;
        this.loadPage();
      },
      error: err => {
        this.deleteError = err?.error?.message || this.appUi.ui.admin.users.deleteFailed;
        this.deletingUserId = null;
      },
    });
  }

  canDelete(user: IUser): boolean {
    if (!user.id || user.id === this.currentUserId) {
      return false;
    }
    return !this.getUserRoles(user).includes('admin');
  }

  getUserDisplayName(user: IUser): string {
    return `${user.name} ${user.surname}`.trim();
  }

  getInitials(user: IUser): string {
    return `${user.name?.charAt(0) || ''}${user.surname?.charAt(0) || ''}`.toUpperCase();
  }

  getUserRoles(user: IUser): UserRoleName[] {
    return (user.roles || [])
      .map(role => (typeof role === 'string' ? role : role?.name))
      .filter((role): role is UserRoleName => role === 'admin' || role === 'shop' || role === 'customer');
  }

  getPrimaryRole(user: IUser): UserRoleName {
    return this.getUserRoles(user)[0] || 'customer';
  }

  getRoleLabel(role: UserRoleName): string {
    if (role === 'shop') {
      return 'Shop';
    }
    if (role === 'admin') {
      return 'Admin';
    }
    return 'Customer';
  }

  getRoleBadgeClass(role: UserRoleName): string {
    if (role === 'admin') {
      return 'bg-brand-100 text-brand-700';
    }
    if (role === 'shop') {
      return 'bg-amber-100 text-amber-800';
    }
    return 'bg-sky-100 text-sky-700';
  }
}
