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
import {ShopHomeComponent} from './_components/shop-home/shop-home.component';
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
    ShopHomeComponent,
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
