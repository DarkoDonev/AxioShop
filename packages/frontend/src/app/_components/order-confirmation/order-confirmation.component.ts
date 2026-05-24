import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {SeoService} from '../../_services/seo.service';
import {StorefrontLabels} from '@shared/data/storefront-labels';

@Component({
  selector: 'app-order-confirmation',
  templateUrl: './order-confirmation.component.html',
})
export class OrderConfirmationComponent implements OnInit {
  orderId: number | null = null;
  isAwaitingConfirmation = false;

  constructor(
    private route: ActivatedRoute,
    private labelsService: StorefrontLabelsService,
    private seo: SeoService,
  ) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  get title(): string {
    return this.isAwaitingConfirmation
      ? this.l.orderConfirmation.awaitingTitle
      : this.l.orderConfirmation.title;
  }

  get message(): string {
    return this.isAwaitingConfirmation
      ? this.l.orderConfirmation.awaitingMessage
      : this.l.orderConfirmation.message;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.orderId = id && !Number.isNaN(id) ? id : null;
    this.isAwaitingConfirmation = this.route.snapshot.queryParamMap.get('status') === 'pending';

    this.seo.update({
      title: `${this.title} | ${this.l.brand.siteName}`,
      description: this.message.slice(0, 160),
      path: this.orderId != null ? `/order-confirmation/${this.orderId}` : '/order-confirmation',
      robots: 'noindex,nofollow',
    });
  }
}
