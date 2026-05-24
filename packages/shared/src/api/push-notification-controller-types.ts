export interface PushSubscriptionBody {
  endpoint: string;
  expirationTime?: number | null;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface PushPublicKeyResponse {
  publicKey: string;
}

export interface PendingOrdersBadgeResponse {
  count: number;
}
