import { sql, ensureSchema } from "./db";
import { SITE } from "./site";

export const DEFAULT_ABOUT = `Peezy Empire is a tailoring and fashion house in Nsukka, Enugu State, owned and run by ${SITE.owner}. We make sharp, affordable, premium outfits for the whole family: men, women and children.

From everyday wear to owambe royalty, every outfit is cut and sewn to your measurements so it fits properly and looks the part. We believe looking good should not cost a fortune.`;

// Every editable site setting. `type` is only used to pick the input in the admin form.
export const SETTING_FIELDS = [
  { group: "Business & contact", key: "name", label: "Business name", def: SITE.name },
  { group: "Business & contact", key: "owner", label: "Owner's name", def: SITE.owner },
  { group: "Business & contact", key: "address", label: "Address", def: SITE.address },
  { group: "Business & contact", key: "phone1", label: "Phone 1", def: SITE.phones[0] },
  { group: "Business & contact", key: "phone2", label: "Phone 2", def: SITE.phones[1] },
  { group: "Business & contact", key: "whatsapp", label: "WhatsApp number (e.g. 08166761610)", def: "08166761610" },
  { group: "Business & contact", key: "email", label: "Business email", def: SITE.email },

  { group: "Social media", key: "instagram_handle", label: "Instagram name", def: SITE.instagram.handle },
  { group: "Social media", key: "instagram_url", label: "Instagram link", def: SITE.instagram.url },
  { group: "Social media", key: "facebook_handle", label: "Facebook name", def: SITE.facebook.handle },
  { group: "Social media", key: "facebook_url", label: "Facebook link", def: SITE.facebook.url },
  { group: "Social media", key: "tiktok_handle", label: "TikTok name", def: SITE.tiktok.handle },
  { group: "Social media", key: "tiktok_url", label: "TikTok link", def: SITE.tiktok.url },

  { group: "Payment", key: "bank_name", label: "Bank name", def: SITE.payment.bank.bankName },
  { group: "Payment", key: "account_name", label: "Account name", def: SITE.payment.bank.accountName },
  { group: "Payment", key: "account_number", label: "Account number", def: SITE.payment.bank.accountNumber },
  { group: "Payment", key: "deposit_percent", label: "Deposit before production (%)", def: String(SITE.payment.depositPercent), type: "number" },

  { group: "Homepage text", key: "hero_title", label: "Main headline (put *stars* around gold words)", def: "Dress Like *Royalty*, Without Breaking the Bank." },
  { group: "Homepage text", key: "hero_subtitle", label: "Sub headline", def: SITE.subtitle },
  { group: "Homepage text", key: "taglines", label: "Taglines (one per line, first 5 show on the homepage)", def: SITE.taglines.join("\n"), type: "textarea" },
  { group: "Homepage text", key: "about_text", label: "About Us text (blank line between paragraphs)", def: DEFAULT_ABOUT, type: "textarea" },
];

export const DEFAULT_LOGO = "/logo.jpg";

export function toWaNumber(phone) {
  const d = String(phone || "").replace(/\D/g, "");
  if (d.startsWith("234")) return d;
  if (d.startsWith("0")) return "234" + d.slice(1);
  return d;
}

export async function getSettings() {
  const s = { logo_url: DEFAULT_LOGO };
  for (const f of SETTING_FIELDS) s[f.key] = f.def;
  try {
    await ensureSchema();
    const rows = await sql`SELECT key, value FROM settings`;
    for (const r of rows) if (r.value !== "") s[r.key] = r.value;
  } catch (e) {
    if (process.env.DATABASE_URL) console.error("Settings error:", e.message);
  }
  s.phones = [s.phone1, s.phone2].filter(Boolean);
  s.waNumber = toWaNumber(s.whatsapp);
  s.depositPercent = Number(s.deposit_percent) || SITE.payment.depositPercent;
  s.taglineList = String(s.taglines).split("\n").map((t) => t.trim()).filter(Boolean);
  return s;
}

export function wa(s, text = "Hello, I'd like to make an enquiry.") {
  return `https://wa.me/${s.waNumber}?text=${encodeURIComponent(text)}`;
}
