import {NgModule, isDevMode} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import {HTTP_INTERCEPTORS, HttpClientModule} from '@angular/common/http';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {ServiceWorkerModule} from '@angular/service-worker';
import {JwtInterceptor} from './_interceptors/jwt.interceptor';

import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {LandingComponent} from './_components/landing/landing.component';
import {RegisterComponent} from './_components/register/register.component';
import {LoginComponent} from './_components/login/login.component';
import {AdminLayoutComponent} from './_components/admin-layout/admin-layout.component';
import {AdminDashboardComponent} from './_components/admin-dashboard/admin-dashboard.component';
import {AdminUsersComponent} from './_components/admin-users/admin-users.component';
import {AdminSettingsComponent} from './_components/admin-settings/admin-settings.component';
import {AdminShopsComponent} from './_components/admin-shops/admin-shops.component';
import {AuthHandoffComponent} from './_components/auth-handoff/auth-handoff.component';
import {StorefrontShellComponent} from './_components/storefront-shell/storefront-shell.component';
import {ShopLinkPipe} from './_pipes/shop-link.pipe';
import {HomeLinkPipe} from './_pipes/home-link.pipe';
import {ShopLayoutComponent} from './_components/shop-layout/shop-layout.component';
import {ShopDashboardComponent} from './_components/shop-dashboard/shop-dashboard.component';
import {ShopCatalogComponent} from './_components/shop-catalog/shop-catalog.component';
import {ShopProductDetailComponent} from './_components/shop-product-detail/shop-product-detail.component';
import {ShopOrdersComponent} from './_components/shop-orders/shop-orders.component';
import {ShopOrderDetailComponent} from './_components/shop-order-detail/shop-order-detail.component';
import {ShopSettingsComponent} from './_components/shop-settings/shop-settings.component';
import {ShopStoreDeliveryComponent} from './_components/shop-store-delivery/shop-store-delivery.component';
import {ShopStoreOrdersComponent} from './_components/shop-store-orders/shop-store-orders.component';
import {ShopStoreBrandingComponent} from './_components/shop-store-branding/shop-store-branding.component';
import {ShopStorefrontLabelsComponent} from './_components/shop-storefront-labels/shop-storefront-labels.component';
import {AccountComponent} from './_components/account/account.component';
import {AccountOrderDetailComponent} from './_components/account-order-detail/account-order-detail.component';
import {StoreBrowseComponent} from './_components/store-browse/store-browse.component';
import {StoreProductComponent} from './_components/store-product/store-product.component';
import {CartComponent} from './_components/cart/cart.component';
import {CheckoutComponent} from './_components/checkout/checkout.component';
import {OrderConfirmationComponent} from './_components/order-confirmation/order-confirmation.component';
import {CartFloaterComponent} from './_components/cart-floater/cart-floater.component';
import {CartAddedModalComponent} from './_components/cart-added-modal/cart-added-modal.component';
import {StorefrontFooterComponent} from './_components/storefront-footer/storefront-footer.component';
import {ShopDirectoryComponent} from './_components/shop-directory/shop-directory.component';

@NgModule({
  declarations: [
    AppComponent,
    ShopDirectoryComponent,
    StorefrontShellComponent,
    ShopLinkPipe,
    HomeLinkPipe,
    LandingComponent,
    RegisterComponent,
    LoginComponent,
    AdminLayoutComponent,
    AdminDashboardComponent,
    AdminUsersComponent,
    AdminSettingsComponent,
    AdminShopsComponent,
    AuthHandoffComponent,
    ShopLayoutComponent,
    ShopDashboardComponent,
    ShopCatalogComponent,
    ShopProductDetailComponent,
    ShopOrdersComponent,
    ShopOrderDetailComponent,
    ShopSettingsComponent,
    ShopStoreDeliveryComponent,
    ShopStoreOrdersComponent,
    ShopStoreBrandingComponent,
    ShopStorefrontLabelsComponent,
    AccountComponent,
    AccountOrderDetailComponent,
    StoreBrowseComponent,
    StoreProductComponent,
    CartComponent,
    CheckoutComponent,
    OrderConfirmationComponent,
    CartFloaterComponent,
    CartAddedModalComponent,
    StorefrontFooterComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    ServiceWorkerModule.register('custom-sw.js', {
      enabled: !isDevMode(),
    }),
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
}
