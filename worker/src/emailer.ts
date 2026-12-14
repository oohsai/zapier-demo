import nodemailer from "nodemailer";

export async function sendEmail(to: string, body: string) {
    const { SMTP_URL, MAIL_FROM } = process.env;
    if (!SMTP_URL || !MAIL_FROM) {
        throw new Error("Set SMTP_URL and MAIL_FROM to send email.");
    }
    // One recipient only, so that a webhook payload cannot add more.
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(to)) {
        throw new Error("The recipient is not one valid email address.");
    }
    await nodemailer.createTransport(SMTP_URL).sendMail({
        from: MAIL_FROM,
        to,
        subject: "Zap notification",
        text: body
    });
}
