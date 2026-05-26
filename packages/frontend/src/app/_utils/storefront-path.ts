/** First URL segments that are app routes, not shop slugs. */
export const RESERVED_ROOT_PATHS = new Set([
  'admin',
  'shop',
  'auth',
  'store',
  'cart',
  'checkout',
  'login',
  'register',
  'account',
  's',
]);

export function isReservedRootSegment(segment: string): boolean {
  return RESERVED_ROOT_PATHS.has(segment);
}

export function slugFromPath(path: string): string | null {
  const segment = path.split('?')[0].split('/').filter(Boolean)[0];
  if (!segment || isReservedRootSegment(segment)) {
    return null;
  }
  return segment;
}

export function isStorefrontPath(path: string): boolean {
  return slugFromPath(path) != null;
}

export function storefrontLink(slug: string, ...segments: string[]): string[] {
  return [slug, ...segments.filter(Boolean)];
}

export function storefrontPublicPath(slug: string, ...segments: string[]): string {
  return '/' + [slug, ...segments.filter(Boolean)].join('/');
}
