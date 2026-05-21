import {Injectable} from '@angular/core';
import {HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from 'src/environments/environment';
import {TokenStorageService} from '../_services/token-storage.service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(private tokenStorage: TokenStorageService) {
  }

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.tokenStorage.getToken();
    const isApiRequest = req.url.startsWith(environment.apiUrl);

    if (!token || !isApiRequest) {
      return next.handle(req);
    }

    return next.handle(req.clone({
      setHeaders: {
        'x-access-token': token,
      },
    }));
  }
}
