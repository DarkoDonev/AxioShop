import {NgModule} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import {HTTP_INTERCEPTORS, HttpClientModule} from '@angular/common/http';
import {ReactiveFormsModule} from '@angular/forms';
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
import {AccountComponent} from './_components/account/account.component';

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
    AccountComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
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
