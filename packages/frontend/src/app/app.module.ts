import {NgModule} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import {HTTP_INTERCEPTORS, HttpClientModule} from '@angular/common/http';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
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
import {ShopLayoutComponent} from './_components/shop-layout/shop-layout.component';
import {ShopDashboardComponent} from './_components/shop-dashboard/shop-dashboard.component';
import {ShopCatalogComponent} from './_components/shop-catalog/shop-catalog.component';
import {ShopProductDetailComponent} from './_components/shop-product-detail/shop-product-detail.component';
import {ShopOrdersComponent} from './_components/shop-orders/shop-orders.component';
import {ShopOrderDetailComponent} from './_components/shop-order-detail/shop-order-detail.component';
import {ShopSettingsComponent} from './_components/shop-settings/shop-settings.component';
import {ShopStoreDeliveryComponent} from './_components/shop-store-delivery/shop-store-delivery.component';
import {ShopStorefrontLabelsComponent} from './_components/shop-storefront-labels/shop-storefront-labels.component';
import {AccountComponent} from './_components/account/account.component';
import {StoreBrowseComponent} from './_components/store-browse/store-browse.component';
import {StoreProductComponent} from './_components/store-product/store-product.component';
import {CartComponent} from './_components/cart/cart.component';
import {CheckoutComponent} from './_components/checkout/checkout.component';
import {OrderConfirmationComponent} from './_components/order-confirmation/order-confirmation.component';
import {CartFloaterComponent} from './_components/cart-floater/cart-floater.component';
import {CartAddedModalComponent} from './_components/cart-added-modal/cart-added-modal.component';
import {StorefrontFooterComponent} from './_components/storefront-footer/storefront-footer.component';

@NgModule({
  declarations: [
    AppComponent,
    LandingComponent,
    RegisterComponent,
    LoginComponent,
    AdminLayoutComponent,
    AdminDashboardComponent,
    AdminUsersComponent,
    AdminSettingsComponent,
    ShopLayoutComponent,
    ShopDashboardComponent,
    ShopCatalogComponent,
    ShopProductDetailComponent,
    ShopOrdersComponent,
    ShopOrderDetailComponent,
    ShopSettingsComponent,
    ShopStoreDeliveryComponent,
    ShopStorefrontLabelsComponent,
    AccountComponent,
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
