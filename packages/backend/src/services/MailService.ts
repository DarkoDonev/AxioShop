import nodemailer from 'nodemailer';
import {factory} from '../utils/ConfigLog4j';

require('dotenv').config();

const config = require('config');
const logger = factory.getLogger('MailService.ts');

export interface SendMailParams {
    to: string;
    subject: string;
    text: string;
    html: string;
}

export class MailService {
    private transporter: nodemailer.Transporter | null = null;

    public isConfigured(): boolean {
        return Boolean(process.env['EMAIL_USERNAME'] && process.env['EMAIL_PASSWORD']);
    }

    public async send(params: SendMailParams): Promise<boolean> {
        if (!this.isConfigured()) {
            logger.warn('Email skipped: EMAIL_USERNAME and EMAIL_PASSWORD are not set');
            return false;
        }

        try {
            await this.getTransporter().sendMail({
                from: config.get('mail.from'),
                to: params.to,
                subject: params.subject,
                text: params.text,
                html: params.html,
            });
            return true;
        } catch (error) {
            logger.error('Failed to send email', error);
            return false;
        }
    }

    private getTransporter(): nodemailer.Transporter {
        if (!this.transporter) {
            this.transporter = nodemailer.createTransport({
                host: 'smtp.gmail.com',
                service: 'gmail',
                auth: {
                    user: process.env['EMAIL_USERNAME'],
                    pass: process.env['EMAIL_PASSWORD'],
                },
                secure: false,
                tls: {rejectUnauthorized: false},
            });
        }
        return this.transporter;
    }
}
