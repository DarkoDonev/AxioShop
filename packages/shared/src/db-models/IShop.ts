export interface IShop {
    id: number;
    slug: string;
    name: string;
    owner_user_id: number;
    logo_url?: string | null;
    accent_color?: string | null;
    active: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
