// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  apiUrl: 'http://localhost:3500/api',
  siteUrl: 'http://localhost:4200',
  /** Public storefront when user is not an admin (guest / customer). */
  defaultShopSlug: 'demo-shop',
  vapidPublicKey: 'BN11xHW6mFdXySV9CJHukSOBubxgvdC4tZfsxLSCYGadGzfEqT7rTk-7E-KG6q1mLHDbCfSr7iR-LLwOjywm_RY',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
