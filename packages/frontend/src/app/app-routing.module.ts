import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {LandingComponent} from './_components/landing/landing.component';
import {RegisterComponent} from './_components/register/register.component';
import {LoginComponent} from './_components/login/login.component';
import {AdminHomeComponent} from './_components/admin-home/admin-home.component';
import {ShopHomeComponent} from './_components/shop-home/shop-home.component';
import {AccountComponent} from './_components/account/account.component';
import {RoleGuard} from './_guards/role.guard';

const routes: Routes = [
  {path: '', component: LandingComponent},
  {path: 'register', component: RegisterComponent},
  {path: 'login', component: LoginComponent},
  {path: 'account', component: AccountComponent, canActivate: [RoleGuard], data: {roles: ['customer']}},
  {path: 'admin', redirectTo: 'admin/home', pathMatch: 'full'},
  {path: 'admin/home', component: AdminHomeComponent, canActivate: [RoleGuard], data: {roles: ['admin']}},
  {path: 'shop', redirectTo: 'shop/home', pathMatch: 'full'},
  {path: 'shop/home', component: ShopHomeComponent, canActivate: [RoleGuard], data: {roles: ['shop']}},
  {path: '**', redirectTo: ''},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {
}
