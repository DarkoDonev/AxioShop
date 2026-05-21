import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {LandingComponent} from './_components/landing/landing.component';
import {RegisterComponent} from './_components/register/register.component';
import {LoginComponent} from './_components/login/login.component';
import {AdminLayoutComponent} from './_components/admin-layout/admin-layout.component';
import {AdminDashboardComponent} from './_components/admin-dashboard/admin-dashboard.component';
import {AdminUsersComponent} from './_components/admin-users/admin-users.component';
import {AdminSettingsComponent} from './_components/admin-settings/admin-settings.component';
import {ShopHomeComponent} from './_components/shop-home/shop-home.component';
import {AccountComponent} from './_components/account/account.component';
import {RoleGuard} from './_guards/role.guard';

const routes: Routes = [
  {path: '', component: LandingComponent},
  {path: 'register', component: RegisterComponent},
  {path: 'login', component: LoginComponent},
  {path: 'account', component: AccountComponent, canActivate: [RoleGuard], data: {roles: ['customer']}},
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [RoleGuard],
    data: {roles: ['admin']},
    children: [
      {path: '', redirectTo: 'dashboard', pathMatch: 'full'},
      {path: 'dashboard', component: AdminDashboardComponent},
      {path: 'users', component: AdminUsersComponent},
      {path: 'settings', component: AdminSettingsComponent},
      {path: 'home', redirectTo: 'dashboard', pathMatch: 'full'},
    ],
  },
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
