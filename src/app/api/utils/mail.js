import nodemailer from "nodemailer";

export function createTransporter() {
  if (!process.env.PROTON_SMTP_USER || !process.env.PROTON_SMTP_TOKEN) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.PROTON_SMTP_HOST || "mail.protonmail.com",
    port: parseInt(process.env.PROTON_SMTP_PORT || "587"),
    secure: false,
    requireTLS: true,
    auth: {
      user: process.env.PROTON_SMTP_USER,
      pass: process.env.PROTON_SMTP_TOKEN,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
}

export async function sendMail({ to, subject, text, html, replyTo, from }) {
  const transporter = createTransporter();
  if (!transporter) {
    return;
  }

  return transporter.sendMail({
    from: from || `"Igraonice" <${process.env.PROTON_SMTP_USER}>`,
    to,
    subject,
    text,
    html,
    ...(replyTo ? { replyTo } : {}),
  });
}
