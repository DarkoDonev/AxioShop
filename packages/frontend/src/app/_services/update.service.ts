import {Inject, Injectable, PLATFORM_ID} from '@angular/core';
import {SwUpdate} from '@angular/service-worker';
import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {catchError, filter, of, switchMap} from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UpdateService {
  constructor(
    private swUpdate: SwUpdate,
    @Inject(PLATFORM_ID) private platformId: object,
    @Inject(DOCUMENT) private document: Document,
  ) {
    if (this.swUpdate.isEnabled && isPlatformBrowser(this.platformId)) {
      this.swUpdate.versionUpdates.pipe(
        filter(event => event.type === 'VERSION_READY'),
        switchMap(() => this.swUpdate.activateUpdate()),
        catchError(() => of(null)),
      ).subscribe(() => this.document.location.reload());
    }
  }
}
