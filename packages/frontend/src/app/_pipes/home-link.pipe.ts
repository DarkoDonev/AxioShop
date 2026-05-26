import {Pipe, PipeTransform} from '@angular/core';
import {StorefrontContextService} from '../_services/storefront-context.service';

@Pipe({
  name: 'homeLink',
  pure: false,
})
export class HomeLinkPipe implements PipeTransform {
  constructor(private shopContext: StorefrontContextService) {
  }

  transform(_value?: unknown): string[] {
    return this.shopContext.link();
  }
}
