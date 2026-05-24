export interface IPushSubscription {
  id?: number;
  user_id: number;
  endpoint: string;
  p256dh: string;
  auth: string;
  expiration_time?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}
