import nodemailer from "nodemailer";

export async function sendAlertEmail(input: { to: string; subject: string; text: string }) {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    ALERT_FROM_EMAIL,
    SMTP_SECURE
  } = process.env;

  // If SMTP isn't configured, behave like a no-op for local demos.
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !ALERT_FROM_EMAIL) {
    return;
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: ALERT_FROM_EMAIL,
    to: input.to,
    subject: input.subject,
    text: input.text
  });
}

