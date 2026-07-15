import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  if (!resend) {
    console.warn(`RESEND_API_KEY not set — skipping email send. Reset URL: ${resetUrl}`);
    return;
  }

  await resend.emails.send({
    from: "Bookmark Manager <onboarding@resend.dev>",
    to,
    subject: "Reset your Bookmark Manager password",
    html: `
      <p>We received a request to reset your Bookmark Manager password.</p>
      <p><a href="${resetUrl}">Click here to choose a new password</a>. This link expires in 1 hour.</p>
      <p>If you didn't request this, you can safely ignore this email.</p>
    `,
  });
}
