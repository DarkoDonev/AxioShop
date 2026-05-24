export function readShopIdFromJwt(token: string | undefined): number | null {
  if (!token) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length < 2) {
    return null;
  }
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    const shopId = payload.shopId;
    return typeof shopId === 'number' ? shopId : null;
  } catch {
    return null;
  }
}
