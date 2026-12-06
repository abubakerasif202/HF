const invalidName = /[\p{Cc}\p{Zl}\p{Zp}|]/u;
export const quoteReferencePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const mailbox = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export function setQuoteEnvelope(fields: FormData, reference: string): boolean {
  const rawName = fields.get("name");
  const rawEmail = fields.get("email");
  const date = fields.get("preferred_moving_date");
  if (typeof rawName !== "string" || invalidName.test(rawName) || typeof rawEmail !== "string"
      || /\p{Cc}/u.test(rawEmail) || typeof date !== "string" || !quoteReferencePattern.test(reference)) return false;

  const name = rawName.trim().replace(/\s+/gu, " ");
  const email = rawEmail.trim();
  if (!name || name.length > 100 || email.length > 254 || email.indexOf("@") > 64 || !mailbox.test(email)) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const movingDate = new Date(date);
  if (!Number.isFinite(movingDate.getTime()) || movingDate.toISOString().slice(0, 10) !== date) return false;

  fields.set("name", name);
  fields.set("email", email);
  fields.set("replyto", email);
  fields.set("quote_reference", reference);
  fields.set("from_name", "HF Removals Adelaide Website");
  fields.set("subject", `HF Quote | ${name} | ${date} | ${reference}`);
  return true;
}
