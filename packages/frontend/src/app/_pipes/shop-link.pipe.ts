import {Pipe, PipeTransform} from '@angular/core';
import {StorefrontContextService} from '../_services/storefront-context.service';

@Pipe({
  name: 'shopLink',
  pure: false,
})
export class ShopLinkPipe implements PipeTransform {
  constructor(private shopContext: StorefrontContextService) {
  }

  transform(value: string | string[] | null | undefined): string[] {
    if (value == null) {
      return this.shopContext.link();
    }
    const segments = (Array.isArray(value) ? value : [value]).map(segment => String(segment));
    return this.shopContext.link(...segments);
  }
}
