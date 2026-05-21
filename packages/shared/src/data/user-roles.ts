export const USER_ROLES = ['admin', 'shop', 'customer'] as const;

export type UserRoleName = typeof USER_ROLES[number];

