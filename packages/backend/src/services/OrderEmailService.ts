import {MailService} from './MailService';
import {StoreLocale} from 'axioshop-shared/src/data/store-locale';
import {OrderStatus} from 'axioshop-shared/src/db-models/IOrder';
import {OrderDetailResponse} from 'axioshop-shared/src/api/ShopController-types';
import users from '../sequelize/models/User';

const config = require('config');

export class OrderEmailService {
    private mailService = new MailService();

    public async sendOrderCreatedEmails(
        order: OrderDetailResponse,
        shopUserId: number,
        options: {
            locale: StoreLocale;
            shopName: string;
            requireConfirmation: boolean;
            notificationEmail: string | null;
        },
    ): Promise<void> {
        const frontendLink = config.get('mail.frontendLink') as string;
        const orderUrl = `${frontendLink}/order-confirmation/${order.id}`;
        const shopOrdersUrl = `${frontendLink}/shop/orders/${order.id}`;
        const isMk = options.locale === 'mk';
        const awaiting = options.requireConfirmation;

        const customerSubject = awaiting
            ? (isMk ? `Нарачка #${order.id} — чекаме потврда` : `Order #${order.id} — awaiting confirmation`)
            : (isMk ? `Нарачка #${order.id} примена` : `Order #${order.id} received`);

        const customerIntro = awaiting
            ? (isMk
                ? 'Ви благодариме! Ја примивме вашата нарачка и ќе ве известиме кога продавницата ќе ја потврди.'
                : 'Thank you! We received your order and will notify you once the shop confirms it.')
            : (isMk
                ? 'Ви благодариме! Вашата нарачка е примена и ќе ја подготвиме за достава. Плаќањето е при достава.'
                : 'Thank you! Your order was received and we will prepare it for delivery. Payment is due on delivery.');

        await this.mailService.send({
            to: order.customer_email,
            subject: customerSubject,
            text: `${customerIntro}\n\n${this.plainOrderSummary(order, isMk)}\n\n${orderUrl}`,
            html: this.wrapHtml(`
                <p>${customerIntro}</p>
                ${this.htmlOrderSummary(order, isMk)}
                <p><a href="${orderUrl}">${isMk ? 'Преглед на нарачката' : 'View order'}</a></p>
            `, options.shopName),
        });

        const shopEmail = await this.resolveShopNotificationEmail(shopUserId, options.notificationEmail);
        if (!shopEmail) {
            return;
        }

        const shopSubject = isMk
            ? `Нова нарачка #${order.id}${awaiting ? ' (чека потврда)' : ''}`
            : `New order #${order.id}${awaiting ? ' (needs confirmation)' : ''}`;

        const shopIntro = isMk
            ? `Нова нарачка од ${order.customer_name}.`
            : `New order from ${order.customer_name}.`;

        await this.mailService.send({
            to: shopEmail,
            subject: shopSubject,
            text: `${shopIntro}\n\n${this.plainOrderSummary(order, isMk)}\n\n${shopOrdersUrl}`,
            html: this.wrapHtml(`
                <p>${shopIntro}</p>
                ${this.htmlOrderSummary(order, isMk)}
                <p><a href="${shopOrdersUrl}">${isMk ? 'Отвори во панелот' : 'Open in shop panel'}</a></p>
            `, options.shopName),
        });
    }

    public async sendStatusUpdateEmail(
        order: OrderDetailResponse,
        previousStatus: OrderStatus,
        options: {locale: StoreLocale; shopName: string},
    ): Promise<void> {
        if (order.status === previousStatus) {
            return;
        }
        if (order.status === 'pending') {
            return;
        }

        const isMk = options.locale === 'mk';
        const statusLabel = this.statusLabel(order.status, isMk);
        const frontendLink = config.get('mail.frontendLink') as string;
        const orderUrl = `${frontendLink}/order-confirmation/${order.id}`;

        const subject = isMk
            ? `Нарачка #${order.id} — ${statusLabel}`
            : `Order #${order.id} — ${statusLabel}`;

        const intro = isMk
            ? `Статусот на вашата нарачка #${order.id} е ажуриран на: <strong>${statusLabel}</strong>.`
            : `Your order #${order.id} status was updated to: <strong>${statusLabel}</strong>.`;

        await this.mailService.send({
            to: order.customer_email,
            subject,
            text: `${intro.replace(/<[^>]+>/g, '')}\n\n${this.plainOrderSummary(order, isMk)}`,
            html: this.wrapHtml(`
                <p>${intro}</p>
                ${this.htmlOrderSummary(order, isMk)}
                <p><a href="${orderUrl}">${isMk ? 'Преглед на нарачката' : 'View order'}</a></p>
            `, options.shopName),
        });
    }

    private async resolveShopNotificationEmail(
        shopUserId: number,
        override: string | null,
    ): Promise<string | null> {
        const trimmed = override?.trim();
        if (trimmed) {
            return trimmed;
        }
        const shopUser = await users.findByPk(shopUserId);
        return shopUser?.email?.trim() || null;
    }

    private statusLabel(status: OrderStatus, isMk: boolean): string {
        const labels: Record<OrderStatus, {en: string; mk: string}> = {
            pending: {en: 'Pending', mk: 'На чекање'},
            confirmed: {en: 'Confirmed', mk: 'Потврдена'},
            processing: {en: 'Processing', mk: 'Во подготовка'},
            shipped: {en: 'Shipped', mk: 'Испратена'},
            delivered: {en: 'Delivered', mk: 'Доставена'},
            cancelled: {en: 'Cancelled', mk: 'Откажана'},
        };
        const entry = labels[status];
        return isMk ? entry.mk : entry.en;
    }

    private plainOrderSummary(order: OrderDetailResponse, isMk: boolean): string {
        const lines = (order.items || []).map(item => {
            const size = item.size_label ? ` (${item.size_label})` : '';
            return `- ${item.product_name}${size} x${item.quantity}: ${item.line_total}`;
        });
        const totalLabel = isMk ? 'Вкупно' : 'Total';
        const deliveryLabel = isMk ? 'Достава' : 'Delivery';
        return [
            ...lines,
            `${deliveryLabel}: ${order.delivery_fee ?? 0}`,
            `${totalLabel}: ${order.total_amount}`,
        ].join('\n');
    }

    private htmlOrderSummary(order: OrderDetailResponse, isMk: boolean): string {
        const rows = (order.items || []).map(item => {
            const size = item.size_label ? ` <small>(${item.size_label})</small>` : '';
            return `<tr><td>${item.product_name}${size}</td><td>${item.quantity}</td><td>${item.line_total}</td></tr>`;
        }).join('');
        const totalLabel = isMk ? 'Вкупно' : 'Total';
        const deliveryLabel = isMk ? 'Достава' : 'Delivery';
        return `
            <table cellpadding="6" cellspacing="0" border="1" style="border-collapse:collapse;width:100%;max-width:520px">
                <thead><tr><th>${isMk ? 'Производ' : 'Product'}</th><th>${isMk ? 'Кол.' : 'Qty'}</th><th>${isMk ? 'Износ' : 'Amount'}</th></tr></thead>
                <tbody>${rows}</tbody>
            </table>
            <p>${deliveryLabel}: ${order.delivery_fee ?? 0}<br>${totalLabel}: <strong>${order.total_amount}</strong></p>
        `;
    }

    private wrapHtml(body: string, shopName: string): string {
        return `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;color:#18181b;line-height:1.5">
            <div style="max-width:560px;margin:0 auto;padding:24px">
                <p style="font-size:12px;color:#71717a;text-transform:uppercase;letter-spacing:.05em">${shopName}</p>
                ${body}
            </div>
        </body></html>`;
    }
}
