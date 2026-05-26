import {FormArray, FormControl, FormGroup, Validators} from '@angular/forms';
import {StorefrontLabels} from '@shared/data/storefront-labels';

export type StorefrontLabelsForm = FormGroup<{
  brand: FormGroup<{
    siteName: FormControl<string>;
    promoBar: FormControl<string>;
    logoPrimary: FormControl<string>;
    logoAccent: FormControl<string>;
    logoTagline: FormControl<string>;
  }>;
  nav: FormGroup<Record<string, FormControl<string>>>;
  hero: FormGroup<Record<string, FormControl<string>>>;
  trust: FormArray<FormGroup<{
    title: FormControl<string>;
    text: FormControl<string>;
  }>>;
  sections: FormGroup<{
    categories: FormGroup<Record<string, FormControl<string>>>;
    featured: FormGroup<Record<string, FormControl<string>>>;
    promo: FormGroup<Record<string, FormControl<string>>>;
    newArrivals: FormGroup<Record<string, FormControl<string>>>;
    topRated: FormGroup<Record<string, FormControl<string>>>;
    specialOffer: FormGroup<Record<string, FormControl<string>>>;
    bestsellers: FormGroup<Record<string, FormControl<string>>>;
    contactStrip: FormGroup<Record<string, FormControl<string>>>;
  }>;
  product: FormGroup<Record<string, FormControl<string>>>;
  cart: FormGroup<Record<string, FormControl<string>>>;
  checkout: FormGroup<Record<string, FormControl<string>>>;
  orderConfirmation: FormGroup<Record<string, FormControl<string>>>;
  footer: FormGroup<Record<string, FormControl<string>>>;
  store: FormGroup<Record<string, FormControl<string>>>;
  messages: FormGroup<Record<string, FormControl<string>>>;
}>;

function requiredControl(value: string): FormControl<string> {
  return new FormControl(value, {nonNullable: true, validators: [Validators.required]});
}

function optionalControl(value: string | undefined): FormControl<string> {
  return new FormControl(value ?? '', {nonNullable: true});
}

function groupFromStrings(values: Record<string, string>): FormGroup<Record<string, FormControl<string>>> {
  const controls: Record<string, FormControl<string>> = {};
  for (const [key, value] of Object.entries(values)) {
    controls[key] = requiredControl(value);
  }
  return new FormGroup(controls);
}

export function buildStorefrontLabelsForm(labels: StorefrontLabels): StorefrontLabelsForm {
  const trustArray = new FormArray(
    labels.trust.map(item => new FormGroup({
      title: requiredControl(item.title),
      text: requiredControl(item.text),
    })),
  );

  return new FormGroup({
    brand: new FormGroup({
      siteName: requiredControl(labels.brand.siteName),
      promoBar: requiredControl(labels.brand.promoBar),
      logoPrimary: optionalControl(labels.brand.logoPrimary),
      logoAccent: optionalControl(labels.brand.logoAccent),
      logoTagline: optionalControl(labels.brand.logoTagline),
    }),
    nav: groupFromStrings(labels.nav),
    hero: groupFromStrings(labels.hero),
    trust: trustArray,
    sections: new FormGroup({
      categories: groupFromStrings(labels.sections.categories),
      featured: groupFromStrings(labels.sections.featured),
      promo: groupFromStrings(labels.sections.promo),
      newArrivals: groupFromStrings(labels.sections.newArrivals),
      topRated: groupFromStrings(labels.sections.topRated),
      specialOffer: groupFromStrings(labels.sections.specialOffer),
      bestsellers: groupFromStrings(labels.sections.bestsellers),
      contactStrip: groupFromStrings(labels.sections.contactStrip),
    }),
    product: groupFromStrings(labels.product),
    cart: groupFromStrings(labels.cart),
    checkout: groupFromStrings(labels.checkout),
    orderConfirmation: groupFromStrings(labels.orderConfirmation),
    footer: groupFromStrings(labels.footer),
    store: groupFromStrings(labels.store),
    messages: groupFromStrings(labels.messages),
  }) as StorefrontLabelsForm;
}

export function labelsFromForm(form: StorefrontLabelsForm): StorefrontLabels {
  const raw = form.getRawValue() as StorefrontLabels;
  const brand = {...raw.brand};
  if (!brand.logoPrimary?.trim()) {
    delete brand.logoPrimary;
  }
  if (!brand.logoAccent?.trim()) {
    delete brand.logoAccent;
  }
  if (!brand.logoTagline?.trim()) {
    delete brand.logoTagline;
  }
  return {...raw, brand};
}
