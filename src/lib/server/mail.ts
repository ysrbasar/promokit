import "server-only";
import type { Order } from "../payment/orderState";
import type { StoredQuote } from "../quote/schema";
import { COMPANY, SITE_URL } from "../site";

/**
 * E-posta bildirimleri (SMTP). Ayarlar yalnız ortam değişkenlerinde; depoya yazılmaz:
 *   SMTP_HOST, SMTP_PORT (465 = SSL, 587 = STARTTLS), SMTP_USER, SMTP_PASS
 *   MAIL_FROM       gönderen; boşsa SMTP_USER
 *   MAIL_NOTIFY_TO  yeni teklif/sipariş bildiriminin gideceği adres(ler); boşsa NEXT_PUBLIC_CONTACT_EMAIL, o da yoksa SMTP_USER
 * Ayarlanmamışsa sessizce atlanır. Gönderim hatası teklif/sipariş kaydını asla bozmaz.
 */

const cfg = () => ({
  host: process.env.SMTP_HOST ?? "",
  port: Number(process.env.SMTP_PORT || 465),
  user: process.env.SMTP_USER ?? "",
  pass: process.env.SMTP_PASS ?? "",
});

export const mailConfigured = () => {
  const c = cfg();
  return !!(c.host && c.user && c.pass);
};

const from = () => {
  const addr = process.env.MAIL_FROM || cfg().user;
  return addr.includes("<") ? addr : `"${COMPANY.name ?? "PromoKit"}" <${addr}>`;
};
const notifyTo = () => process.env.MAIL_NOTIFY_TO || COMPANY.email || cfg().user;

type Mail = { to: string; subject: string; html: string; replyTo?: string };

async function send(mails: Mail[]): Promise<void> {
  if (!mailConfigured() || mails.length === 0) return;
  const c = cfg();
  try {
    const nodemailer = (await import("nodemailer")).default;
    const t = nodemailer.createTransport({
      host: c.host,
      port: c.port,
      secure: c.port === 465,
      auth: { user: c.user, pass: c.pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    const results = await Promise.allSettled(mails.map((m) => t.sendMail({ from: from(), ...m, text: toText(m.html) })));
    results.forEach((r, i) => r.status === "rejected" && console.error("[e-posta] gönderilemedi:", mails[i].subject, (r.reason as Error)?.message));
    t.close();
  } catch (e) {
    console.error("[e-posta] SMTP hatası:", (e as Error).message);
  }
}

/* ───────────── şablon yardımcıları ───────────── */

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
const tl = (n: number) => n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ₺";
const toText = (html: string) =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|tr|h\d|li)>/gi, "\n")
    .replace(/<\/t[dh]>/gi, "  ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const layout = (title: string, body: string) => `<!doctype html><html lang="tr"><body style="margin:0;background:#f5f2ec;font-family:Arial,Helvetica,sans-serif;color:#0e1525">
<div style="max-width:600px;margin:0 auto;padding:24px">
<div style="background:#0e1525;color:#f5f2ec;padding:18px 24px;border-radius:12px 12px 0 0;font-size:20px;font-weight:bold">PromoKit</div>
<div style="background:#ffffff;padding:24px;border-radius:0 0 12px 12px">
<h1 style="font-size:20px;margin:0 0 16px">${esc(title)}</h1>
${body}
</div>
<p style="font-size:12px;color:#6b7280;margin:16px 4px">${esc(COMPANY.name ?? "PromoKit")} · ${esc(SITE_URL.replace(/^https?:\/\//, ""))}${COMPANY.phone ? " · " + esc(COMPANY.phone) : ""}</p>
</div></body></html>`;

const table = (head: string[], rows: string[][]) =>
  `<table style="width:100%;border-collapse:collapse;font-size:14px;margin:12px 0">
<tr>${head.map((h, i) => `<th style="text-align:${i ? "right" : "left"};border-bottom:2px solid #0e1525;padding:6px 4px">${esc(h)}</th>`).join("")}</tr>
${rows.map((r) => `<tr>${r.map((c, i) => `<td style="text-align:${i ? "right" : "left"};border-bottom:1px solid #e5e7eb;padding:6px 4px">${c}</td>`).join("")}</tr>`).join("\n")}
</table>`;

const contactBlock = (c: StoredQuote["contact"]) =>
  `<p style="font-size:14px;line-height:1.6">
<b>${esc(c.company)}</b><br>${esc(c.fullName)}<br>
<a href="mailto:${esc(c.email)}">${esc(c.email)}</a> · <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a><br>
Şehir: ${esc(c.city)}${c.deliveryDate ? `<br>İstenen teslim: ${esc(c.deliveryDate)}` : ""}
${c.notes ? `<br><br>Not: ${esc(c.notes)}` : ""}</p>`;

/* ───────────── teklif talebi ───────────── */

export async function sendQuoteMails(q: StoredQuote): Promise<void> {
  const k = q.kit;
  // Müşteriye ve yöneticiye giden listede alış fiyatı yok; yalnız ürün, renk ve adet
  const rows = q.snapshot.map((s) => [`${esc(s.name)}<br><span style="color:#6b7280;font-size:12px">${esc(s.variantCode ?? s.productCode)}${s.color ? " · " + esc(s.color) : ""}${s.printMethod ? " · baskı: " + esc(s.printMethod) : ""}</span>`, esc(s.qty)]);
  const items = table(["Ürün", "Adet"], rows);
  const kitLine = `<p style="font-size:14px">Kit: <b>${esc(k.name)}</b> · ${esc(k.kitQuantity)} adet</p>`;

  const admin: Mail = {
    to: notifyTo(),
    replyTo: q.contact.email,
    subject: `Yeni teklif talebi ${q.id} · ${q.contact.company}`,
    html: layout(`Yeni teklif talebi · ${q.id}`, `${contactBlock(q.contact)}${kitLine}${items}
${q.attachment ? `<p style="font-size:14px">Ek dosya: ${esc(q.attachment.fileName)} (panelde)</p>` : ""}
<p><a href="${SITE_URL}/admin/teklifler" style="display:inline-block;background:#0e1525;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Panelde aç</a></p>`),
  };
  const customer: Mail = {
    to: q.contact.email,
    replyTo: COMPANY.email ?? undefined,
    subject: `Teklif talebiniz alındı · ${q.id}`,
    html: layout(
      "Teklif talebiniz bize ulaştı",
      `<p style="font-size:14px;line-height:1.6">Sayın ${esc(q.contact.fullName)},<br><br>
Talebiniz <b>${esc(q.id)}</b> numarasıyla kaydedildi. Ekibimiz stok ve baskı seçeneklerini doğrulayıp fiyat teklifinizi en kısa sürede e-posta ile iletecek.</p>
${kitLine}${items}
<p style="font-size:14px;line-height:1.6">Bu e-postayı yanıtlayarak bize ulaşabilirsiniz.</p>`,
    ),
  };
  await send([admin, customer]);
}

/* ───────────── ödenen sipariş ───────────── */

export async function sendOrderPaidMails(o: Order): Promise<void> {
  const rows = o.lines.map((l) => [`${esc(l.name)}${l.variantLabel ? `<br><span style="color:#6b7280;font-size:12px">${esc(l.variantLabel)}</span>` : ""}`, esc(l.qty), tl(l.unitPrice), tl(l.net)]);
  rows.push(["Ara toplam (KDV hariç)", "", "", tl(o.net)], ["KDV", "", "", tl(o.vat)], ["<b>Toplam (KDV dahil)</b>", "", "", `<b>${tl(o.amount)}</b>`]);
  const items = table(["Ürün", "Adet", "Birim", "Tutar"], rows);
  const test = o.testMode ? `<p style="background:#fef3c7;padding:8px 12px;border-radius:8px;font-size:13px">TEST ödemesi — gerçek tahsilat yapılmadı.</p>` : "";

  const admin: Mail = {
    to: notifyTo(),
    replyTo: o.contact.email,
    subject: `${o.testMode ? "[TEST] " : ""}Yeni ödenmiş sipariş ${o.id} · ${tl(o.amount)}`,
    html: layout(`Yeni sipariş · ${o.id}`, `${test}${contactBlock(o.contact)}${items}
<p><a href="${SITE_URL}/admin/siparisler" style="display:inline-block;background:#0e1525;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Panelde aç</a></p>`),
  };
  const customer: Mail = {
    to: o.contact.email,
    replyTo: COMPANY.email ?? undefined,
    subject: `Siparişiniz alındı · ${o.id}`,
    html: layout(
      "Siparişiniz ve ödemeniz alındı",
      `${test}<p style="font-size:14px;line-height:1.6">Sayın ${esc(o.contact.fullName)},<br><br>
<b>${esc(o.id)}</b> numaralı siparişinizin ödemesi alındı. Ürünleriniz hazırlanıp kargoya verildiğinde ayrıca bilgilendirileceksiniz.</p>
${items}
<p style="font-size:13px;line-height:1.6;color:#374151">Bu sipariş <a href="${SITE_URL}/mesafeli-satis">Ön Bilgilendirme Formu ve Mesafeli Satış Sözleşmesi</a> kapsamındadır; sözleşme metni bu bağlantıda yer alır. Sorularınız için bu e-postayı yanıtlayabilirsiniz.</p>`,
    ),
  };
  await send([admin, customer]);
}
