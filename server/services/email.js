import nodemailer from 'nodemailer';

function transporter() {
  if (!process.env.SMTP_HOST) return null;
  return nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: false, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined });
}

export async function sendMail({ to, subject, text, html }) {
  const mailer = transporter();
  if (!mailer) return false;
  await mailer.sendMail({ from: process.env.SMTP_FROM || 'Northstar <no-reply@northstar.local>', to, subject, text, html });
  return true;
}
