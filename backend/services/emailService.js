import nodemailer from 'nodemailer';

export async function sendResetCode(email, code) {
  const requiredSettings = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'];
  const missingSetting = requiredSettings.find(setting => !process.env[setting]);

  if (missingSetting) {
    throw new Error(`Email is not configured. Add ${missingSetting} to backend/.env`);
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Your MunchMate password reset code',
    text: `Your password reset code is ${code}. It expires in 10 minutes.`,
  });
}
