import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {ShopDirectoryComponent} from './_components/shop-directory/shop-directory.component';
import {StorefrontShellComponent} from './_components/storefront-shell/storefront-shell.component';
import {LandingComponent} from './_components/landing/landing.component';
import {RegisterComponent} from './_components/register/register.component';
import {LoginComponent} from './_components/login/login.component';
import {AdminLayoutComponent} from './_components/admin-layout/admin-layout.component';
import {AdminDashboardComponent} from './_components/admin-dashboard/admin-dashboard.component';
import {AdminUsersComponent} from './_components/admin-users/admin-users.component';
import {AdminSettingsComponent} from './_components/admin-settings/admin-settings.component';
import {AdminShopsComponent} from './_components/admin-shops/admin-shops.component';
import {AuthHandoffComponent} from './_components/auth-handoff/auth-handoff.component';
import {ShopLayoutComponent} from './_components/shop-layout/shop-layout.component';
import {ShopDashboardComponent} from './_components/shop-dashboard/shop-dashboard.component';
import {ShopCatalogComponent} from './_components/shop-catalog/shop-catalog.component';
import {ShopProductDetailComponent} from './_components/shop-product-detail/shop-product-detail.component';
import {ShopOrdersComponent} from './_components/shop-orders/shop-orders.component';
import {ShopOrderDetailComponent} from './_components/shop-order-detail/shop-order-detail.component';
import {ShopSettingsComponent} from './_components/shop-settings/shop-settings.component';
import {AccountComponent} from './_components/account/account.component';
import {AccountOrderDetailComponent} from './_components/account-order-detail/account-order-detail.component';
import {StoreBrowseComponent} from './_components/store-browse/store-browse.component';
import {StoreProductComponent} from './_components/store-product/store-product.component';
import {CartComponent} from './_components/cart/cart.component';
import {CheckoutComponent} from './_components/checkout/checkout.component';
import {OrderConfirmationComponent} from './_components/order-confirmation/order-confirmation.component';
import {RoleGuard} from './_guards/role.guard';
import {PublicHomeGuard} from './_guards/public-home.guard';

const storefrontChildren: Routes = [
  {path: '', component: LandingComponent},
  {path: 'store', component: StoreBrowseComponent},
  {path: 'category/:categoryId', component: StoreBrowseComponent},
  {path: 'products/:id', component: StoreProductComponent},
  {path: 'store/category/:categoryId', redirectTo: 'category/:categoryId', pathMatch: 'full'},
  {path: 'store/products/:id', redirectTo: 'products/:id', pathMatch: 'full'},
  {path: 'cart', component: CartComponent},
  {path: 'checkout', component: CheckoutComponent},
  {path: 'order-confirmation/:id', component: OrderConfirmationComponent},
  {path: 'register', component: RegisterComponent},
  {path: 'login', component: LoginComponent},
  {path: 'account', component: AccountComponent, canActivate: [RoleGuard], data: {roles: ['customer']}},
  {path: 'account/orders/:id', component: AccountOrderDetailComponent, canActivate: [RoleGuard], data: {roles: ['customer']}},
];

/** Old `/s/{slug}/...` URLs → `/{slug}/...` */
const legacyStorefrontRedirects: Routes = [
  {path: 's/:shopSlug', redirectTo: '/:shopSlug', pathMatch: 'full'},
  {path: 's/:shopSlug/products/:id', redirectTo: '/:shopSlug/products/:id'},
  {path: 's/:shopSlug/category/:categoryId', redirectTo: '/:shopSlug/category/:categoryId'},
  {path: 's/:shopSlug/cart', redirectTo: '/:shopSlug/cart'},
  {path: 's/:shopSlug/checkout', redirectTo: '/:shopSlug/checkout'},
  {path: 's/:shopSlug/login', redirectTo: '/:shopSlug/login'},
  {path: 's/:shopSlug/register', redirectTo: '/:shopSlug/register'},
  {path: 's/:shopSlug/account', redirectTo: '/:shopSlug/account'},
  {path: 's/:shopSlug/account/orders/:id', redirectTo: '/:shopSlug/account/orders/:id'},
  {path: 's/:shopSlug/order-confirmation/:id', redirectTo: '/:shopSlug/order-confirmation/:id'},
  {path: 's/:shopSlug/store', redirectTo: '/:shopSlug/store', pathMatch: 'full'},
  {path: 's/:shopSlug/store/products/:id', redirectTo: '/:shopSlug/products/:id'},
  {path: 's/:shopSlug/store/category/:categoryId', redirectTo: '/:shopSlug/category/:categoryId'},
];

const routes: Routes = [
  {path: '', component: ShopDirectoryComponent, canActivate: [PublicHomeGuard]},
  ...legacyStorefrontRedirects,
  {path: 'store', redirectTo: '', pathMatch: 'full'},
  {path: 'cart', redirectTo: '', pathMatch: 'full'},
  {path: 'checkout', redirectTo: '', pathMatch: 'full'},
  {path: 'login', redirectTo: '', pathMatch: 'full'},
  {path: 'register', redirectTo: '', pathMatch: 'full'},
  {path: 'account', redirectTo: '', pathMatch: 'full'},
  {path: 'auth/handoff', component: AuthHandoffComponent},
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [RoleGuard],
    data: {roles: ['admin']},
    children: [
      {path: '', redirectTo: 'dashboard', pathMatch: 'full'},
      {path: 'dashboard', component: AdminDashboardComponent},
      {path: 'shops', component: AdminShopsComponent},
      {path: 'users', component: AdminUsersComponent},
      {path: 'settings', component: AdminSettingsComponent},
      {path: 'home', redirectTo: 'dashboard', pathMatch: 'full'},
    ],
  },
  {
    path: 'shop',
    component: ShopLayoutComponent,
    canActivate: [RoleGuard],
    data: {roles: ['shop']},
    children: [
      {path: '', redirectTo: 'dashboard', pathMatch: 'full'},
      {path: 'dashboard', component: ShopDashboardComponent},
      {path: 'catalog/products/:id', component: ShopProductDetailComponent},
      {path: 'catalog', component: ShopCatalogComponent},
      {path: 'orders', component: ShopOrdersComponent},
      {path: 'orders/:id', component: ShopOrderDetailComponent},
      {path: 'settings', component: ShopSettingsComponent},
      {path: 'home', redirectTo: 'dashboard', pathMatch: 'full'},
    ],
  },
  {
    path: ':shopSlug',
    component: StorefrontShellComponent,
    children: storefrontChildren,
  },
  {path: '**', redirectTo: ''},
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    anchorScrolling: 'enabled',
    scrollOffset: [0, 80],
  })],
  exports: [RouterModule],
})
export class AppRoutingModule {
}
