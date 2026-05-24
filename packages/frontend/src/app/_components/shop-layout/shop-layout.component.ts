import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AppUiService} from '../../_services/app-ui.service';
import {ShopContextService} from '../../_services/shop-context.service';
import {ShopService} from '../../_services/shop.service';
import {TokenStorageService} from '../../_services/token-storage.service';
import {ShopContextResponse} from '@shared/api/ShopController-types';

@Component({
  selector: 'app-shop-layout',
  templateUrl: './shop-layout.component.html',
})
export class ShopLayoutComponent implements OnInit {
  context: ShopContextResponse | null = null;
  linkCopied = false;
  isLoadingContext = true;

  constructor(
    private router: Router,
    private tokenStorage: TokenStorageService,
    private shopContext: ShopContextService,
    private shopService: ShopService,
    readonly appUi: AppUiService,
  ) {
  }

  get navItems() {
    const nav = this.appUi.ui.layout.shop.nav;
    return [
      {label: nav.dashboard, path: '/shop/dashboard'},
      {label: nav.catalog, path: '/shop/catalog'},
      {label: nav.orders, path: '/shop/orders'},
      {label: nav.settings, path: '/shop/settings'},
    ];
  }

  get displayName(): string {
    return this.context?.siteName || this.context?.name || 'AxioShop';
  }

  get logoUrl(): string | null {
    return this.shopService.getUploadUrl(this.context?.logoUrl);
  }

  get accentStyle(): Record<string, string> | null {
    const color = this.context?.accentColor;
    if (!color) {
      return null;
    }
    return {'--shop-accent': color};
  }

  ngOnInit(): void {
    this.shopContext.load().subscribe({
      next: ctx => {
        this.context = ctx;
        this.isLoadingContext = false;
      },
      error: () => {
        this.isLoadingContext = false;
      },
    });
  }

  isActive(path: string): boolean {
    const url = this.router.url.split('?')[0];
    return url === path || url.startsWith(path + '/');
  }

  previewStore(): void {
    if (!this.context?.storeUrl) {
      return;
    }
    window.open(this.context.storeUrl, '_blank', 'noopener,noreferrer');
  }

  async copyShareLink(): Promise<void> {
    if (!this.context?.shareUrl) {
      return;
    }
    try {
      await navigator.clipboard.writeText(this.context.shareUrl);
      this.linkCopied = true;
      window.setTimeout(() => {
        this.linkCopied = false;
      }, 2000);
    } catch {
      window.prompt(this.appUi.ui.layout.shop.copyLinkFallback, this.context.shareUrl);
    }
  }

  logout(): void {
    this.tokenStorage.signOut();
    this.router.navigate(['/login']);
  }
}
