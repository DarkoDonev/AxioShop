import {DOCUMENT} from '@angular/common';
import {Inject, Injectable} from '@angular/core';
import {Meta, Title} from '@angular/platform-browser';
import {environment} from 'src/environments/environment';

export interface SeoConfig {
  title: string;
  description: string;
  path?: string;
  image?: string | null;
  type?: 'website' | 'product';
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  robots?: string;
}

@Injectable({
  providedIn: 'root',
})
export class SeoService {
  private get siteUrl(): string {
    const configured = environment.siteUrl?.trim();
    if (configured) {
      return configured.replace(/\/$/, '');
    }
    if (typeof window !== 'undefined' && window.location?.origin) {
      return window.location.origin;
    }
    return 'http://localhost:4200';
  }

  constructor(
    private title: Title,
    private meta: Meta,
    @Inject(DOCUMENT) private document: Document,
  ) {
  }

  update(config: SeoConfig): void {
    const canonical = config.path
      ? `${this.siteUrl}${config.path.startsWith('/') ? config.path : `/${config.path}`}`
      : this.siteUrl;
    const image = config.image ?? `${this.siteUrl}/favicon.ico`;
    const type = config.type ?? 'website';

    this.title.setTitle(config.title);
    this.meta.updateTag({name: 'description', content: config.description});
    this.meta.updateTag({name: 'robots', content: config.robots ?? 'index,follow'});
    this.meta.updateTag({property: 'og:title', content: config.title});
    this.meta.updateTag({property: 'og:description', content: config.description});
    this.meta.updateTag({property: 'og:type', content: type});
    this.meta.updateTag({property: 'og:url', content: canonical});
    this.meta.updateTag({property: 'og:image', content: image});
    this.meta.updateTag({property: 'og:locale', content: 'mk_MK'});
    this.meta.updateTag({name: 'twitter:card', content: 'summary_large_image'});
    this.meta.updateTag({name: 'twitter:title', content: config.title});
    this.meta.updateTag({name: 'twitter:description', content: config.description});
    this.meta.updateTag({name: 'twitter:image', content: image});

    this.setCanonical(canonical);
    this.setJsonLd(config.jsonLd);
  }

  private setCanonical(url: string): void {
    let link = this.document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(data?: Record<string, unknown> | Record<string, unknown>[]): void {
    const id = 'axioshop-json-ld';
    const existing = this.document.getElementById(id);
    existing?.remove();
    if (!data) {
      return;
    }
    const script = this.document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    this.document.head.appendChild(script);
  }
}
