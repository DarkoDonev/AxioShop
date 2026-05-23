import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {StorefrontLabelsService} from '../../_services/storefront-labels.service';
import {StorefrontLabels} from '@shared/data/storefront-labels';

@Component({
  selector: 'app-order-confirmation',
  templateUrl: './order-confirmation.component.html',
})
export class OrderConfirmationComponent implements OnInit {
  orderId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private labelsService: StorefrontLabelsService,
  ) {
  }

  get l(): StorefrontLabels {
    return this.labelsService.labels;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.orderId = id && !Number.isNaN(id) ? id : null;
  }
}
