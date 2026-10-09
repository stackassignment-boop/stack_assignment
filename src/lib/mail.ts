/**
 * Outbound notification for new enquiries and orders.
 *
 * Why this file exists: until 2026-10-09 the project had no mail or messaging
 * library installed at all, while three code paths told the visitor they would
 * be contacted — `/api/inquiries` ("We will get back to you soon!"),
 * `/api/orders/public` ("We will send you a quote soon.") and the order form
 * ("We will contact you shortly via email and phone."). An enquiry was written
 * to the database and nobody was told, so the only way to discover a lead was
 * to open the admin panel. The one enquiry the site had ever received sat
 * unanswered for fifty days for exactly that reason.
 *
 * The design rule here is more important than the feature: **notification is
 * best-effort and must never be able to turn a successful submission into a
 * failure.** A lead that is saved but not emailed is recoverable from the admin
 * panel. A lead that 500s because the mail provider was down is gone. So every
 * function below resolves rather than throws, is bounded by a timeout so a hung
 * provider cannot hang the request, and returns a status the caller is free to
 * ignore.
 *
 * Unconfigured is a supported state. With no `RESEND_API_KEY` set the module is
 * a no-op and the site behaves exactly as it did before this file existed, so
 * this can ship before the environment variables are in place.
 */

import { Resend } from 'resend';

/** What happened, for logging. Callers are not required to act on it. */
export type MailOutcome = 'sent' | 'skipped' | 'failed';

/**
 * A provider call that hangs would hold the API route open and the visitor
 * would watch a spinner. Five seconds is generous for a single HTTP POST and
 * still short enough that a dead provider is barely noticeable.
 */
const SEND_TIMEOUT_MS = 5_000;

function config() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  const owner = process.env.MAIL_TO_OWNER;
  return { apiKey, from, owner, ready: Boolean(apiKey && from) };
}

/** True when mail can actually be sent. Exported so routes can log intent. */
export function isMailConfigured(): boolean {
  return config().ready;
}

type Message = {
  to: string;
  subject: string;
  text: string;
  /** Lets the owner reply straight to the student from their inbox. */
  replyTo?: string;
};

async function send(message: Message, label: string): Promise<MailOutcome> {
  const { apiKey, from, ready } = config();

  if (!ready) {
    // Deliberately not an error. See the module comment: shipping before the
    // environment is configured must be safe.
    console.info(`[mail] ${label} skipped — RESEND_API_KEY or MAIL_FROM not set`);
    return 'skipped';
  }

  try {
    const resend = new Resend(apiKey);
    const result = await Promise.race([
      resend.emails.send({
        from: from as string,
        to: message.to,
        subject: message.subject,
        text: message.text,
        ...(message.replyTo ? { replyTo: message.replyTo } : {}),
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`timed out after ${SEND_TIMEOUT_MS}ms`)), SEND_TIMEOUT_MS)
      ),
    ]);

    if (result && typeof result === 'object' && 'error' in result && result.error) {
      // Resend reports delivery problems in the body rather than by throwing.
      console.error(`[mail] ${label} rejected by provider:`, result.error);
      return 'failed';
    }

    console.info(`[mail] ${label} sent`);
    return 'sent';
  } catch (error) {
    // Never rethrow. The row is already saved; losing the notification is the
    // acceptable failure, losing the lead is not.
    console.error(`[mail] ${label} failed:`, error instanceof Error ? error.message : error);
    return 'failed';
  }
}

/**
 * Both sends run in parallel and neither can reject, so one failing has no
 * effect on the other or on the caller.
 */
async function sendBoth(ownerMessage: Message | null, customerMessage: Message, kind: string) {
  const jobs: Array<Promise<MailOutcome>> = [send(customerMessage, `${kind} confirmation`)];
  if (ownerMessage) jobs.push(send(ownerMessage, `${kind} notification`));
  else console.warn(`[mail] ${kind} notification skipped — MAIL_TO_OWNER not set`);

  const results = await Promise.allSettled(jobs);
  return results.map((r) => (r.status === 'fulfilled' ? r.value : 'failed')) as MailOutcome[];
}

function describe(pairs: Array<[string, string | number | null | undefined]>): string {
  return pairs
    .filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '')
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
}

/**
 * The customer-facing copy is deliberately plain about what the service does.
 * This business is positioned on academic integrity, and advertising an
 * academic cheating service is a separate offence from providing one under
 * s 114B of the TEQSA Act — so an automated email that implied work would be
 * written for submission would be the worst possible place to get the wording
 * wrong. It promises a reply and nothing else.
 */
const SIGNOFF = [
  '',
  'What happens next: a person reads your message and replies to this address.',
  '',
  'Stack Assignment provides tutoring, feedback and editing on work you have',
  'written yourself. We do not write or supply work for submission.',
  '',
  'Stack Assignment',
  'https://www.stackassignment.com',
].join('\n');

export async function notifyNewInquiry(inquiry: {
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
  source?: string | null;
  id?: string;
}): Promise<MailOutcome[]> {
  const { owner } = config();

  const ownerMessage: Message | null = owner
    ? {
        to: owner,
        replyTo: inquiry.email,
        subject: `New enquiry: ${inquiry.subject || 'no subject'} — ${inquiry.name}`,
        text: [
          'A new enquiry was submitted on stackassignment.com.',
          '',
          describe([
            ['Name', inquiry.name],
            ['Email', inquiry.email],
            ['Phone', inquiry.phone],
            ['Subject', inquiry.subject],
            ['Source', inquiry.source || 'website'],
            ['Reference', inquiry.id],
          ]),
          '',
          'Message:',
          inquiry.message,
          '',
          'Reply to this email to answer the student directly.',
          'Admin panel: https://www.stackassignment.com/admin',
        ].join('\n'),
      }
    : null;

  const customerMessage: Message = {
    to: inquiry.email,
    subject: 'We received your enquiry — Stack Assignment',
    text: [
      `Hi ${inquiry.name},`,
      '',
      'Thanks for getting in touch. Your enquiry has reached us and we will reply',
      'to this address.',
      '',
      'For reference, this is what you sent:',
      '',
      inquiry.message,
      SIGNOFF,
    ].join('\n'),
  };

  return sendBoth(ownerMessage, customerMessage, 'enquiry');
}

export async function notifyNewOrder(order: {
  orderNumber: string;
  email: string;
  phone?: string | null;
  subject: string;
  description: string;
  pages: number | string;
  deadline: Date | string;
  service?: string | null;
  coupon?: string | null;
  attachmentsCount?: number;
}): Promise<MailOutcome[]> {
  const { owner } = config();
  const deadline =
    order.deadline instanceof Date ? order.deadline.toISOString() : String(order.deadline);

  const ownerMessage: Message | null = owner
    ? {
        to: owner,
        replyTo: order.email,
        subject: `New order ${order.orderNumber}: ${order.subject}`,
        text: [
          'A new order request was submitted on stackassignment.com.',
          'It needs a quote — no price is set automatically.',
          '',
          describe([
            ['Order', order.orderNumber],
            ['Email', order.email],
            ['Phone', order.phone],
            ['Subject', order.subject],
            ['Pages', order.pages],
            ['Deadline', deadline],
            ['Service', order.service],
            ['Coupon', order.coupon],
            ['Attachments', order.attachmentsCount ?? 0],
          ]),
          '',
          'Description:',
          order.description,
          '',
          'Reply to this email to answer the student directly.',
          'Admin panel: https://www.stackassignment.com/admin',
        ].join('\n'),
      }
    : null;

  const customerMessage: Message = {
    to: order.email,
    subject: `We received your request (${order.orderNumber}) — Stack Assignment`,
    text: [
      'Hi,',
      '',
      `Your request has reached us. Its reference is ${order.orderNumber} — quote it`,
      'if you need to get in touch about it.',
      '',
      describe([
        ['Subject', order.subject],
        ['Pages', order.pages],
        ['Deadline', deadline],
        ['Files received', order.attachmentsCount ?? 0],
      ]),
      '',
      'Nothing is charged at this stage. We will review what you have sent and',
      'reply to this address with a quote.',
      SIGNOFF,
    ].join('\n'),
  };

  return sendBoth(ownerMessage, customerMessage, 'order');
}
