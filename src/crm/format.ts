// Money is stored in paise and dates as ISO text. Everything people read or
// type goes through here.

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatMoney = (paise: number) => rupees.format(paise / 100);

/** "45,000.50" -> 4500050. Null when it isn't an amount. */
export function parseMoney(text: string): number | null {
  const clean = text.replace(/[₹,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

export const moneyInput = (paise: number) => (paise ? String(paise / 100) : "");

/** A calendar day in the reader's own time zone, as YYYY-MM-DD. */
export function dayOf(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const today = () => dayOf(new Date());

export function daysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return dayOf(d);
}

/** Midday, so the day stays the same if it's read in a nearby time zone. */
export const dayToTimestamp = (day: string) => new Date(`${day}T12:00:00`).toISOString();

export function formatDay(day: string | null): string {
  if (!day) return "";
  const d = new Date(day.length === 10 ? `${day}T12:00:00` : day);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

export function timeAgo(value: string): string {
  const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `${days} d ago` : formatDay(value);
}

/** wa.me wants digits with a country code. Ten digits means an Indian mobile. */
export function whatsappLink(phone: string): string | null {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
}

export function websiteLink(site: string): string {
  return /^https?:\/\//i.test(site) ? site : `https://${site}`;
}
