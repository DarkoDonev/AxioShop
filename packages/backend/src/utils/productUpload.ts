import fs from 'fs';
import path from 'path';
import multer from 'multer';
import {Request} from 'express';
import {getParsedToken} from './jwtUtils';

const UPLOADS_ROOT = path.join(__dirname, '../../uploads/products');

const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
]);

export function getProductUploadDir(shopUserId: number): string {
    return path.join(UPLOADS_ROOT, String(shopUserId));
}

export function getProductImageRelativePath(shopUserId: number, filename: string): string {
    return `uploads/products/${shopUserId}/${filename}`;
}

export function deleteProductImageFile(imagePath: string | null | undefined): void {
    if (!imagePath) {
        return;
    }
    const absolutePath = path.join(__dirname, '../..', imagePath);
    if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
    }
}

async function getShopUserIdFromRequest(req: Request): Promise<number | null> {
    const token = req.headers['x-access-token'] as string | undefined;
    if (!token) {
        return null;
    }
    const parsed = await getParsedToken(token);
    return parsed?.id ?? null;
}

export const productImageUpload = multer({
    storage: multer.diskStorage({
        destination: async (req, _file, cb) => {
            try {
                const shopUserId = await getShopUserIdFromRequest(req);
                if (!shopUserId) {
                    cb(new Error('Unauthorized'), '');
                    return;
                }
                const dir = getProductUploadDir(shopUserId);
                fs.mkdirSync(dir, {recursive: true});
                cb(null, dir);
            } catch (e) {
                cb(e as Error, '');
            }
        },
        filename: (_req, file, cb) => {
            const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
            const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
            cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`);
        },
    }),
    limits: {fileSize: 5 * 1024 * 1024},
    fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
        }
    },
});
