/**
 * Seeds demo shop catalog, storefront copy, and product images.
 *
 * Usage:
 *   npm run seed-catalog
 *   npm run seed-catalog -- --force-images   # re-download images for existing products
 *   npm run seed-catalog -- --force-labels   # overwrite storefront text settings
 *
 * Requires: DB env vars in .env, migrations applied.
 * Creates shop@axioshop.local (password: Shop123!) if no shop user exists.
 * Store slug: demo-shop — edit copy in Shop → Storefront labels after seeding.
 */
import fs from 'fs';
import path from 'path';
import sequelizeConnection from '../sequelize';
import users from '../sequelize/models/User';
import roles from '../sequelize/models/Role';
import user_roles from '../sequelize/models/UserRole';
import categories from '../sequelize/models/Category';
import products from '../sequelize/models/Product';
import shops from '../sequelize/models/Shop';
import shop_storefront_settings from '../sequelize/models/ShopStorefrontSettings';
import {encryptPassword} from '../utils/encrypt-password';
import {getProductUploadDir, getProductImageRelativePath} from '../utils/productUpload';
import {ProductSizesService} from '../services/ProductSizesService';
import {
    buildDemoStorefrontLabelsSeed,
    DEMO_SHOP_DISPLAY_NAME,
    DEMO_SHOP_SLUG,
} from 'axioshop-shared/src/data/demo-storefront-labels-seed';

require('dotenv').config();

const FORCE_IMAGES = process.argv.includes('--force-images');
const FORCE_LABELS = process.argv.includes('--force-labels');

const SHOP_USER = {
    name: 'Demo',
    surname: 'Shop',
    email: 'shop@axioshop.local',
    password: 'Shop123!',
    mobile_phone: '+38970111222',
};

type CatalogProduct = {
    name: string;
    description: string;
    price: number;
    discount_price?: number | null;
    imageUrl: string;
    sizes?: Array<{size_label: string; stock: number}>;
};

type CatalogCategory = {
    name: string;
    products: CatalogProduct[];
};

const CATALOG: CatalogCategory[] = [
    {
        name: 'Clothing',
        products: [
            {
                name: 'Classic Cotton T-Shirt',
                description: 'Soft breathable cotton tee for everyday wear. Relaxed fit, crew neck.',
                price: 24.99,
                imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Slim Fit Denim Jeans',
                description: 'Mid-rise jeans with stretch denim and a modern tapered leg.',
                price: 59.99,
                discount_price: 44.99,
                imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Leather Biker Jacket',
                description: 'Genuine leather jacket with quilted shoulders and zip details.',
                price: 189.99,
                imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Linen Summer Shirt',
                description: 'Lightweight linen blend shirt, perfect for warm days.',
                price: 49.99,
                discount_price: 39.99,
                imageUrl: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&h=800&fit=crop&q=80',
                sizes: [
                    {size_label: 'XS', stock: 2},
                    {size_label: 'S', stock: 8},
                    {size_label: 'M', stock: 12},
                    {size_label: 'L', stock: 6},
                    {size_label: 'XL', stock: 3},
                ],
            },
            {
                name: 'Wool Blend Sweater',
                description: 'Cozy crew-neck sweater in a premium wool blend.',
                price: 69.99,
                imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Floral Midi Dress',
                description: 'Elegant midi dress with a flattering waist and flowing skirt.',
                price: 79.99,
                discount_price: 59.99,
                imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d58199?w=600&h=800&fit=crop&q=80',
            },
        ],
    },
    {
        name: 'Electronics',
        products: [
            {
                name: 'Wireless Noise-Cancelling Earbuds',
                description: 'Compact earbuds with 24h battery case and rich balanced sound.',
                price: 89.99,
                discount_price: 69.99,
                imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Smart Fitness Watch',
                description: 'Track steps, heart rate, sleep, and notifications on your wrist.',
                price: 149.99,
                imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=800&fit=crop&q=80',
            },
            {
                name: '10000mAh Power Bank',
                description: 'Fast-charge portable battery with dual USB-C ports.',
                price: 34.99,
                discount_price: 27.99,
                imageUrl: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Portable Bluetooth Speaker',
                description: 'Water-resistant speaker with deep bass and 12-hour playtime.',
                price: 54.99,
                imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'USB-C 7-in-1 Hub',
                description: 'HDMI, SD card, and USB ports for laptops and tablets.',
                price: 45.99,
                discount_price: 36.99,
                imageUrl: 'https://images.unsplash.com/photo-1625948515291-6966efd757c8?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Mechanical Keyboard',
                description: 'Tactile switches, RGB backlight, and aluminum frame.',
                price: 119.99,
                imageUrl: 'https://images.unsplash.com/photo-1511467497429-309a63badae4?w=600&h=800&fit=crop&q=80',
            },
        ],
    },
    {
        name: 'Home & Living',
        products: [
            {
                name: 'Ceramic Mug Set (4)',
                description: 'Matte glazed mugs, dishwasher safe, 350ml each.',
                price: 32.99,
                imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca09?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Soy Wax Scented Candle',
                description: '40-hour burn time with notes of cedar and vanilla.',
                price: 22.99,
                discount_price: 17.99,
                imageUrl: 'https://images.unsplash.com/photo-1602607759036-0a9429e6d176?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Knit Throw Blanket',
                description: 'Chunky knit blanket for sofa or bed, ultra soft acrylic blend.',
                price: 48.99,
                imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Bamboo Desk Organizer',
                description: 'Keep pens, notes, and gadgets tidy on your workspace.',
                price: 28.99,
                discount_price: 22.99,
                imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Minimalist Table Lamp',
                description: 'Warm LED desk lamp with adjustable arm and touch dimmer.',
                price: 42.99,
                imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Indoor Ceramic Plant Pot',
                description: 'Hand-finished pot with drainage tray, 18cm diameter.',
                price: 26.99,
                imageUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d024d42c?w=600&h=800&fit=crop&q=80',
            },
        ],
    },
    {
        name: 'Beauty',
        products: [
            {
                name: 'Hydrating Face Moisturizer',
                description: 'Daily moisturizer with hyaluronic acid for all skin types.',
                price: 29.99,
                discount_price: 24.99,
                imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Vitamin C Brightening Serum',
                description: 'Lightweight serum to even tone and boost radiance.',
                price: 38.99,
                imageUrl: 'https://images.unsplash.com/photo-1620916564558-607511fba042?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Nourishing Hair Oil',
                description: 'Argan and coconut blend for smooth, shiny hair.',
                price: 24.99,
                discount_price: 19.99,
                imageUrl: 'https://images.unsplash.com/photo-1527799820374-dcf8bcb9b010?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Shea Butter Body Lotion',
                description: 'Rich body lotion that absorbs quickly without greasiness.',
                price: 19.99,
                imageUrl: 'https://images.unsplash.com/photo-1570194065650-d99fb4b13565?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Gentle Foaming Cleanser',
                description: 'pH-balanced cleanser that removes makeup without stripping.',
                price: 18.99,
                discount_price: 14.99,
                imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&h=800&fit=crop&q=80',
            },
        ],
    },
    {
        name: 'Sports & Outdoors',
        products: [
            {
                name: 'Premium Yoga Mat',
                description: 'Non-slip 5mm mat with carrying strap, eco-friendly TPE.',
                price: 39.99,
                discount_price: 31.99,
                imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Insulated Water Bottle 750ml',
                description: 'Keeps drinks cold 24h or hot 12h, BPA-free stainless steel.',
                price: 27.99,
                imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Resistance Bands Set',
                description: 'Five latex bands with handles and door anchor for home workouts.',
                price: 32.99,
                discount_price: 25.99,
                imageUrl: 'https://images.unsplash.com/photo-1598289431512-97c3eaa5e8a2?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Lightweight Running Cap',
                description: 'Breathable cap with adjustable strap and UV protection.',
                price: 21.99,
                imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e820?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Camping Headlamp',
                description: 'Rechargeable LED headlamp with red night mode and 300 lumens.',
                price: 29.99,
                imageUrl: 'https://images.unsplash.com/photo-1504851149312-7a075496ded9?w=600&h=800&fit=crop&q=80',
            },
            {
                name: 'Foldable Picnic Blanket',
                description: 'Water-resistant backing, folds into a compact carry pouch.',
                price: 36.99,
                discount_price: 28.99,
                imageUrl: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=600&h=800&fit=crop&q=80',
            },
        ],
    },
];

function slugify(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function downloadImage(url: string, destBasePath: string): Promise<string> {
    const response = await fetch(url, {redirect: 'follow'});
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${url}`);
    }
    const contentType = response.headers.get('content-type') || '';
    let ext = '.jpg';
    if (contentType.includes('png')) {
        ext = '.png';
    } else if (contentType.includes('webp')) {
        ext = '.webp';
    }
    const base = destBasePath.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    const finalPath = `${base}${ext}`;
    fs.mkdirSync(path.dirname(finalPath), {recursive: true});
    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(finalPath, buffer);
    return finalPath;
}

async function downloadProductImage(
    shopUserId: number,
    productName: string,
    imageUrl: string,
): Promise<string> {
    const uploadDir = getProductUploadDir(shopUserId);
    fs.mkdirSync(uploadDir, {recursive: true});
    const baseName = `${slugify(productName)}-${Date.now()}`;
    const destBase = path.join(uploadDir, baseName);
    const fallbackUrl = `https://picsum.photos/seed/${slugify(productName)}/600/800`;

    let absolutePath: string;
    try {
        absolutePath = await downloadImage(imageUrl, destBase);
    } catch (primaryError) {
        console.warn(`    ! fallback image for ${productName}:`, (primaryError as Error).message);
        absolutePath = await downloadImage(fallbackUrl, destBase);
    }

    const filename = path.basename(absolutePath);
    return getProductImageRelativePath(shopUserId, filename);
}

async function resolveShopUserId(): Promise<number> {
    const shopRole = await roles.findOne({where: {name: 'shop'}});
    if (!shopRole) {
        throw new Error('Shop role not found. Run migrations and seed roles first.');
    }

    const existingShopUsers = await users.findAll({
        include: [{
            model: roles,
            where: {id: shopRole.id},
            through: {attributes: []},
        }],
        where: {active: true},
        order: [['id', 'ASC']],
    });

    if (existingShopUsers.length) {
        const shopUserId = existingShopUsers[0].id;
        await ensureDemoShopRecord(shopUserId);
        return shopUserId;
    }

    const password = await encryptPassword(SHOP_USER.password);
    const shopUser = await users.create({
        name: SHOP_USER.name,
        surname: SHOP_USER.surname,
        email: SHOP_USER.email,
        password,
        mobile_phone: SHOP_USER.mobile_phone,
        active: true,
    });

    await user_roles.create({
        idUser: shopUser.id,
        idRole: shopRole.id,
    });

    console.log(`Created shop user: ${SHOP_USER.email} / ${SHOP_USER.password}`);
    const shopUserId = shopUser.id;
    await ensureDemoShopRecord(shopUserId);
    return shopUserId;
}

async function ensureDemoShopRecord(shopUserId: number): Promise<void> {
    const existing = await shops.findOne({where: {owner_user_id: shopUserId}});
    if (!existing) {
        await shops.create({
            slug: DEMO_SHOP_SLUG,
            name: DEMO_SHOP_DISPLAY_NAME,
            owner_user_id: shopUserId,
            active: true,
        });
        console.log(`Created shop: /${DEMO_SHOP_SLUG}`);
        return;
    }

    const updates: {slug?: string; name?: string} = {};
    if (existing.slug !== DEMO_SHOP_SLUG) {
        updates.slug = DEMO_SHOP_SLUG;
    }
    if (existing.name !== DEMO_SHOP_DISPLAY_NAME) {
        updates.name = DEMO_SHOP_DISPLAY_NAME;
    }
    if (Object.keys(updates).length) {
        await existing.update(updates);
        console.log(`Updated shop record → /${DEMO_SHOP_SLUG} (${DEMO_SHOP_DISPLAY_NAME})`);
    }
}

async function seedStorefrontSettings(shopUserId: number): Promise<void> {
    const labelOverrides = buildDemoStorefrontLabelsSeed({
        siteName: DEMO_SHOP_DISPLAY_NAME,
        phone: SHOP_USER.mobile_phone,
    });

    const existing = await shop_storefront_settings.findOne({
        where: {shop_user_id: shopUserId},
    });

    if (existing && Object.keys(existing.labels ?? {}).length > 0 && !FORCE_LABELS) {
        console.log('Storefront labels: skipped (already set; use --force-labels to reset)');
        return;
    }

    if (existing) {
        await existing.update({
            locale: 'mk',
            labels: labelOverrides,
        });
        console.log('Storefront labels: updated (mk, Demo Shop copy)');
    } else {
        await shop_storefront_settings.create({
            shop_user_id: shopUserId,
            locale: 'mk',
            labels: labelOverrides,
        });
        console.log('Storefront labels: created (mk, Demo Shop copy)');
    }
}

async function ensureCategory(shopUserId: number, name: string): Promise<number> {
    const existing = await categories.findOne({
        where: {shop_user_id: shopUserId, name},
    });
    if (existing) {
        return existing.id;
    }
    const created = await categories.create({
        name,
        shop_user_id: shopUserId,
        active: true,
    });
    console.log(`  + category: ${name}`);
    return created.id;
}

const sizesService = new ProductSizesService();

async function seedProduct(
    shopUserId: number,
    categoryId: number,
    item: CatalogProduct,
): Promise<'created' | 'skipped' | 'updated'> {
    const existing = await products.findOne({
        where: {shop_user_id: shopUserId, name: item.name},
    });

    const shop = await shops.findOne({
        where: {owner_user_id: shopUserId},
    });


    if (existing && existing.image_path && !FORCE_IMAGES) {
        if (item.sizes?.length) {
            await sizesService.syncProductSizes(existing.id, item.sizes);
        }
        return 'skipped';
    }

    let imagePath = existing?.image_path ?? null;
    if (!imagePath || FORCE_IMAGES) {
        console.log(`    ↓ image: ${item.name}`);
        imagePath = await downloadProductImage(shopUserId, item.name, item.imageUrl);
    }

    const payload = {
        name: item.name,
        shop_user_id: shopUserId,
        category_id: categoryId,
        description: item.description,
        price: item.price,
        discount_price: item.discount_price ?? null,
        image_path: imagePath,
        active: true,
        shop_id: shop.id
    };

    if (existing) {
        await existing.update(payload);
        if (item.sizes?.length) {
            await sizesService.syncProductSizes(existing.id, item.sizes);
        }
        return 'updated';
    }

    const created = await products.create(payload);
    if (item.sizes?.length) {
        await sizesService.syncProductSizes(created.id, item.sizes);
    }
    return 'created';
}

async function main(): Promise<void> {
    console.log('AxioShop catalog seed — starting...\n');

    await sequelizeConnection.authenticate();
    const shopUserId = await resolveShopUserId();
    console.log(`Shop user id: ${shopUserId}\n`);

    await seedStorefrontSettings(shopUserId);
    console.log('');

    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const group of CATALOG) {
        console.log(`Category: ${group.name}`);
        const categoryId = await ensureCategory(shopUserId, group.name);

        for (const item of group.products) {
            try {
                const result = await seedProduct(shopUserId, categoryId, item);
                if (result === 'created') {
                    created++;
                    console.log(`    + product: ${item.name}`);
                } else if (result === 'updated') {
                    updated++;
                    console.log(`    ~ product: ${item.name}`);
                } else {
                    skipped++;
                }
            } catch (err) {
                console.error(`    ! failed: ${item.name}`, (err as Error).message);
            }
        }
        console.log('');
    }

    const total = await products.count({where: {shop_user_id: shopUserId, active: true}});
    console.log('Done.');
    console.log(`  Created: ${created}`);
    console.log(`  Updated: ${updated}`);
    console.log(`  Skipped: ${skipped}`);
    console.log(`  Active products in shop: ${total}`);
    console.log(`  Images saved under: uploads/products/${shopUserId}/`);
}

main()
    .then(() => process.exit(0))
    .catch(err => {
        console.error('Catalog seed failed:', err);
        process.exit(1);
    });
