import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from 'src/environments/environment';
import {
  AdminStatsResponse,
  ChangeAdminPasswordBody,
  UpdateAdminProfileBody,
} from '@shared/api/AdminController-types';
import {CreateUserBody} from '@shared/api/UsersController-types';
import {IUser} from '@shared/db-models/IUser';

const httpOptions = {
  headers: new HttpHeaders({'Content-Type': 'application/json'}),
};

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private readonly adminApi = environment.apiUrl + '/admin/';
  private readonly usersApi = environment.apiUrl + '/users';

  constructor(private http: HttpClient) {
  }

  getStats(): Observable<AdminStatsResponse> {
    return this.http.get<AdminStatsResponse>(this.adminApi + 'stats');
  }

  getUsers(): Observable<IUser[]> {
    return this.http.get<IUser[]>(this.usersApi);
  }

  getProfile(): Observable<IUser> {
    return this.http.get<IUser>(this.adminApi + 'me');
  }

  updateProfile(body: UpdateAdminProfileBody): Observable<IUser> {
    return this.http.patch<IUser>(this.adminApi + 'me', body, httpOptions);
  }

  changePassword(body: ChangeAdminPasswordBody): Observable<{message: string}> {
    return this.http.patch<{message: string}>(this.adminApi + 'me/password', body, httpOptions);
  }

  createShopUser(body: Omit<CreateUserBody, 'role'>): Observable<IUser> {
    return this.http.post<IUser>(this.usersApi, {
      ...body,
      role: 'shop',
    }, httpOptions);
  }

  deleteUser(userId: number): Observable<{message: string}> {
    return this.http.delete<{message: string}>(`${this.usersApi}/${userId}`);
  }
}
