import nodemailer from 'nodemailer';
import { env } from './env';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASSWORD,
  },
});

export async function sendOTPEmail(email: string, otp: string) {
  await transporter.sendMail({
    from: `"BrainHatch" <${env.EMAIL_USER}>`,
    to: email,
    subject: 'BrainHatch - Verify your email',
    html: `<p>Your OTP is <strong>${otp}</strong></p>`,
  });
}