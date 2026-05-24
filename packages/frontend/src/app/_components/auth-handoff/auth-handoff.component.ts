import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {TokenStorageService} from '../../_services/token-storage.service';

@Component({
  selector: 'app-auth-handoff',
  template: '<p class="ui-page text-center text-sm text-zinc-600">Се вчитува панелот...</p>',
})
export class AuthHandoffComponent implements OnInit {
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tokenStorage: TokenStorageService,
  ) {
  }

  ngOnInit(): void {
    const hash = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash;
    const params = new URLSearchParams(hash);
    const accessToken = params.get('accessToken');
    const refreshToken = params.get('refreshToken');
    const userRaw = params.get('user');
    const redirect = params.get('redirect') || '/shop/dashboard';

    if (!accessToken || !refreshToken || !userRaw) {
      void this.router.navigate(['/login']);
      return;
    }

    try {
      const user = JSON.parse(decodeURIComponent(userRaw));
      this.tokenStorage.saveToken(accessToken);
      this.tokenStorage.saveRefreshToken(refreshToken);
      this.tokenStorage.saveUser(user);
      void this.router.navigateByUrl(redirect);
    } catch {
      void this.router.navigate(['/login']);
    }
  }
}
