import "server-only";

export type Email = { to: string; subject: string; text: string };

export interface Mailer {
  send(email: Email): Promise<void>;
}

/**
 * Prints emails to the server log. Swap for a real provider (SMTP, Resend,
 * SES...) by implementing Mailer and exporting it here.
 */
class ConsoleMailer implements Mailer {
  async send(email: Email) {
    console.info(`\n[mailer] To: ${email.to}\n[mailer] Subject: ${email.subject}\n${email.text}\n`);
  }
}

export const mailer: Mailer = new ConsoleMailer();
