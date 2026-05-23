import {Component} from '@angular/core';
import {StorefrontLabels} from '@shared/data/storefront-labels';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';

@Component({
  selector: 'app-storefront-footer',
  templateUrl: './storefront-footer.component.html',
})
export class StorefrontFooterComponent {
  readonly year = new Date().getFullYear();

  constructor(private labelsService: StorefrontLabelsService) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }
}
