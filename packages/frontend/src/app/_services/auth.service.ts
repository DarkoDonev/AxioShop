import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from 'src/environments/environment';
import {SigninResponse, SignupBody} from "@shared/api/AuthenticationController-types";

const AUTH_API = environment.apiUrl + '/auth/';

const httpOptions = {
  headers: new HttpHeaders({'Content-Type': 'application/json'}),
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private http: HttpClient) {
  }

  login(email: string, password: string): Observable<SigninResponse> {
    return this.http.post(
      AUTH_API + 'signin',
      {
        email,
        password
      },
      httpOptions
    ) as Observable<SigninResponse>;
  }

  loginForShop(shopSlug: string, email: string, password: string): Observable<SigninResponse> {
    return this.http.post(
      `${environment.apiUrl}/s/${shopSlug}/auth/signin`,
      {email, password},
      httpOptions,
    ) as Observable<SigninResponse>;
  }

  register(newUser: SignupBody) {
    return this.http.post<void>(AUTH_API + 'signup', newUser, httpOptions);
  }

  registerForShop(shopSlug: string, newUser: SignupBody): Observable<SigninResponse> {
    return this.http.post(
      `${environment.apiUrl}/s/${shopSlug}/auth/signup`,
      newUser,
      httpOptions,
    ) as Observable<SigninResponse>;
  }

  isExistingMail(newEmail: string): Observable<boolean> {
    let params = new HttpParams().set('email', newEmail);
    let url = AUTH_API + 'isExistingEmail';
    return this.http.post<boolean>(url, null, {params});
  }

  checkPassword(email: string, password: string): Observable<boolean> {
    let params = new HttpParams().set('password', password).set('email', email);
    let url = AUTH_API + 'checkPassword';
    return this.http.post<boolean>(url, null, {params});
  }

  forgotPasswordSendEmail(email: string): Observable<boolean> {
    const url = AUTH_API + 'forgotPasswordSendEmail';
    return this.http.post<boolean>(url, {email: email})
  }

  resetForgottenPassword(password: string, confirmPassword: string, token: string): Observable<any> {
    let url = AUTH_API + 'resetForgottenPassword';
    return this.http.post(url, {
      password: password,
      confirmPassword: confirmPassword,
      token: token
    })
  }

  refreshTokens(refreshToken: string) {
    const url = AUTH_API + 'refreshToken';
    return this.http.post(url, {
      refreshToken: refreshToken
    })
  }

  removeRefreshToken(token: string) {
    const url = AUTH_API + 'refreshToken'
    return this.http.delete(url, {body: {refreshToken: token}},);
  }
}
