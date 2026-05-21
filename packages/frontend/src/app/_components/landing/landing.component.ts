import {Component} from '@angular/core';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
})
export class LandingComponent {
  readonly shopName = 'AxioShop';
  readonly tagline = 'Your single-shop online store - coming soon.';
}
