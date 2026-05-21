import {Worker} from "bullmq";
import {mailTransporter} from "./MailTransporter";
import {connection} from "./BullMQ";
import {SendMailOptions} from "nodemailer";

const config = require('config');
const mailConfig = config.get('mail')

let errorLogged = false;


const emailWorker = new Worker('mailerQueue', async job => {
    const {to, subject, text, html, attachment} = job.data;
    let mailOptions: SendMailOptions = {
        from: mailConfig.get('from'),
        to,
        subject,
        text,
        html
    };

    // Check if attachment is present
    if (attachment) {
        mailOptions.attachments =
            [
                {
                    filename: attachment.filename,
                    content: Buffer.from(attachment.content, 'base64'),  // Decode base64 back to binary
                    contentType: attachment.contentType
                }
            ]
    }
        // Send the email
        await mailTransporter.sendMail(mailOptions);

}, {connection})

emailWorker.on('completed', job => {
    console.debug(`The job with id ${job.id} has been completed!`)
})

emailWorker.on('error', error => {
    if (!errorLogged) {
        console.error(`unexpected error thrown by the email worker`, error);
    }
    errorLogged = true;
});

emailWorker.on('failed', (job, error) => {
        // @ts-ignore
        console.error(`The job with id ${job.id} has not completed`, error)
    }
)

console.info('BullMQ email worker started')

export {emailWorker};
