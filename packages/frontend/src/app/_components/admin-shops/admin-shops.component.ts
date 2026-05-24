import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {environment} from 'src/environments/environment';
import {AppUiService} from '../../_services/app-ui.service';
import {AdminService} from '../../_services/admin.service';
import {
  AdminShopListItem,
  CreateAdminShopBody,
  UpdateAdminShopBody,
} from '@shared/api/AdminController-types';
import {IUser} from '@shared/db-models/IUser';
import {ownerPasswordMatchValidator} from '../../utils/form-validators';

@Component({
  selector: 'app-admin-shops',
  templateUrl: './admin-shops.component.html',
})
export class AdminShopsComponent implements OnInit {
  shops: AdminShopListItem[] = [];
  shopOwners: IUser[] = [];
  isLoading = true;
  isSaving = false;
  isDeleting = false;
  loadError = '';
  saveError = '';
  saveMessage = '';
  deleteError = '';
  editingShop: AdminShopListItem | null = null;
  shopToDelete: AdminShopListItem | null = null;
  ownerMode: 'new' | 'existing' = 'new';

  createForm = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    slug: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]}),
    active: new FormControl(true, {nonNullable: true}),
    owner_user_id: new FormControl<number | null>(null),
    owner_name: new FormControl('', {nonNullable: true}),
    owner_surname: new FormControl('', {nonNullable: true}),
    owner_email: new FormControl('', {nonNullable: true, validators: [Validators.email]}),
    owner_password: new FormControl('', {nonNullable: true, validators: [Validators.minLength(8)]}),
    owner_repeat_password: new FormControl('', {nonNullable: true}),
    owner_mobile_phone: new FormControl('', {nonNullable: true}),
  }, {validators: [ownerPasswordMatchValidator]});

  editForm = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    slug: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]}),
    active: new FormControl(true, {nonNullable: true}),
    owner_user_id: new FormControl<number | null>(null, {validators: [Validators.required]}),
  });

  constructor(
    private adminService: AdminService,
    readonly appUi: AppUiService,
  ) {
  }

  ngOnInit(): void {
    this.loadPage();
  }

  get ui() {
    return this.appUi.ui.admin.shops;
  }

  loadPage(): void {
    this.isLoading = true;
    this.loadError = '';
    this.adminService.getShops().subscribe({
      next: shops => {
        this.shops = shops;
        this.loadShopOwners();
        this.isLoading = false;
      },
      error: err => {
        this.loadError = err?.error?.message || this.ui.loadFailed;
        this.isLoading = false;
      },
    });
  }

  private loadShopOwners(): void {
    this.adminService.getUsers().subscribe({
      next: users => {
        const ownerIds = new Set(this.shops.map(shop => shop.owner_user_id));
        this.shopOwners = users.filter(user => {
          const roles = (user.roles || []).map(role => typeof role === 'string' ? role : role?.name);
          return roles.includes('shop') && user.id != null && !ownerIds.has(user.id);
        });
      },
    });
  }

  setOwnerMode(mode: 'new' | 'existing'): void {
    this.ownerMode = mode;
    if (mode === 'new') {
      this.createForm.patchValue({owner_user_id: null});
    }
  }

  startEdit(shop: AdminShopListItem): void {
    this.editingShop = shop;
    this.saveError = '';
    this.saveMessage = '';
    this.editForm.reset({
      name: shop.name,
      slug: shop.slug,
      active: shop.active,
      owner_user_id: shop.owner_user_id,
    });
  }

  cancelEdit(): void {
    this.editingShop = null;
  }

  saveEdit(): void {
    if (!this.editingShop || this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const raw = this.editForm.getRawValue();
    const body: UpdateAdminShopBody = {
      name: raw.name,
      slug: raw.slug,
      active: raw.active,
      owner_user_id: raw.owner_user_id ?? undefined,
    };
    this.isSaving = true;
    this.saveError = '';
    this.adminService.updateShop(this.editingShop.id, body).subscribe({
      next: () => {
        this.isSaving = false;
        this.editingShop = null;
        this.saveMessage = this.ui.updated;
        this.loadPage();
      },
      error: err => {
        this.saveError = err?.error?.message || this.ui.saveFailed;
        this.isSaving = false;
      },
    });
  }

  createShop(): void {
    this.saveError = '';
    this.saveMessage = '';

    if (this.ownerMode === 'new') {
      this.createForm.get('owner_user_id')?.clearValidators();
      ['owner_name', 'owner_surname', 'owner_email', 'owner_password', 'owner_mobile_phone'].forEach(key => {
        this.createForm.get(key)?.setValidators([Validators.required]);
        if (key === 'owner_email') {
          this.createForm.get(key)?.addValidators(Validators.email);
        }
        if (key === 'owner_password') {
          this.createForm.get(key)?.addValidators(Validators.minLength(8));
        }
      });
    } else {
      this.createForm.get('owner_user_id')?.setValidators([Validators.required]);
      ['owner_name', 'owner_surname', 'owner_email', 'owner_password', 'owner_mobile_phone', 'owner_repeat_password'].forEach(key => {
        this.createForm.get(key)?.clearValidators();
      });
    }
    this.createForm.updateValueAndValidity();

    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const raw = this.createForm.getRawValue();
    const body: CreateAdminShopBody = {
      name: raw.name,
      slug: raw.slug,
      active: raw.active,
    };

    if (this.ownerMode === 'existing' && raw.owner_user_id != null) {
      body.owner_user_id = raw.owner_user_id;
    } else {
      body.owner = {
        name: raw.owner_name,
        surname: raw.owner_surname,
        email: raw.owner_email,
        password: raw.owner_password,
        mobile_phone: raw.owner_mobile_phone,
      };
    }

    this.isSaving = true;
    this.adminService.createShop(body).subscribe({
      next: () => {
        this.isSaving = false;
        this.saveMessage = this.ui.created;
        this.createForm.reset({name: '', slug: '', active: true});
        this.ownerMode = 'new';
        this.loadPage();
      },
      error: err => {
        this.saveError = err?.error?.message || this.ui.saveFailed;
        this.isSaving = false;
      },
    });
  }

  openDeleteModal(shop: AdminShopListItem): void {
    this.shopToDelete = shop;
  }

  closeDeleteModal(): void {
    if (!this.isDeleting) {
      this.shopToDelete = null;
    }
  }

  confirmDelete(): void {
    const shop = this.shopToDelete;
    if (!shop) {
      return;
    }

    this.isDeleting = true;
    this.deleteError = '';
    this.adminService.deleteShop(shop.id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.shopToDelete = null;
        this.loadPage();
      },
      error: err => {
        this.deleteError = err?.error?.message || this.ui.deleteFailed;
        this.isDeleting = false;
      },
    });
  }

  openShopPanel(shop: AdminShopListItem): void {
    this.adminService.impersonateShop(shop.id).subscribe({
      next: res => {
        const user = encodeURIComponent(JSON.stringify(res.user));
        const url = `${environment.siteUrl}/auth/handoff#accessToken=${encodeURIComponent(res.accessToken)}&refreshToken=${encodeURIComponent(res.refreshToken)}&user=${user}&redirect=${encodeURIComponent('/shop/dashboard')}`;
        window.open(url, '_blank', 'noopener');
      },
      error: err => {
        this.saveError = err?.error?.message || this.ui.impersonateFailed;
      },
    });
  }

  openStorefront(shop: AdminShopListItem): void {
    window.open(`${environment.siteUrl}/s/${shop.slug}`, '_blank', 'noopener');
  }

  formatRevenue(value: number): string {
    return new Intl.NumberFormat('mk-MK', {style: 'currency', currency: 'MKD'}).format(value);
  }

  getOwnerLabel(shop: AdminShopListItem): string {
    return `${shop.owner.name} ${shop.owner.surname}`.trim();
  }

}
