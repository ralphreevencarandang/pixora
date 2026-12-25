import nodemailer from "nodemailer";

export type SmtpConfig = {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
};

export type SmtpAttachment = {
  filename: string;
  content: Buffer;
  contentType: string;
};

export type SmtpMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  attachments?: SmtpAttachment[];
};

export function readSmtpConfig(): SmtpConfig | null {
  const host = process.env.SMTP_HOST ?? "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT ?? "465");
  const user = process.env.SMTP_USER;
  const pass = (process.env.SMTP_PASS ?? process.env.SMTP_PASSWORD)?.replace(/\s+/g, "");

  if (!user || !pass || !Number.isFinite(port)) return null;

  return {
    host,
    port,
    user,
    pass,
    from: process.env.SMTP_FROM ?? `Pixora <${user}>`,
  };
}

export async function sendSmtpMail(config: SmtpConfig, message: SmtpMessage) {
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: { user: config.user, pass: config.pass },
  });

  await transporter.sendMail({ from: config.from, ...message });
}
