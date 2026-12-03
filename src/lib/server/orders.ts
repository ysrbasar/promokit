import "server-only";
import { randomBytes } from "node:crypto";
import path from "node:path";
import type { Order } from "../payment/orderState";
import { RUNTIME_DIR, readJson, writeJson } from "./jsonStore";
import { mailConfigured, sendOrderPaidMails } from "./mail";
import { listNames } from "./storage";

/** Kartla ödenen siparişler: data/runtime/orders/<id>.json (git'e girmez) */
const ORDERS_DIR = path.join(RUNTIME_DIR, "orders");
const ID_RE = /^PK\d{8}-[A-Z0-9]{6}$/;

export const newOrderId = () => {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const r = Array.from(randomBytes(6), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
  return `PK${d}-${r}`;
};

const file = (id: string) => {
  if (!ID_RE.test(id)) throw new Error("Geçersiz sipariş numarası");
  return path.join(ORDERS_DIR, `${id}.json`);
};

export async function getOrder(id: string): Promise<Order | null> {
  if (!ID_RE.test(id)) return null;
  return readJson<Order>(file(id));
}

/** Kaydeder; sipariş ilk kez "Ödendi" olduğunda müşteriye ve yöneticiye e-posta gider (webhook, durum sorgusu veya panel — hangisi önce gelirse) */
export async function saveOrder(o: Order) {
  const notify = o.status === "paid" && !o.paidMailSentAt && mailConfigured();
  if (notify) o.paidMailSentAt = new Date().toISOString();
  await writeJson(file(o.id), { ...o, updatedAt: new Date().toISOString() });
  if (notify) await sendOrderPaidMails(o);
}

/** Panelden silme / geri alma. Doğrudan yazılır: eski ödenmiş sipariş silinirken müşteriye e-posta gitmesin. */
export async function setOrderDeleted(id: string, deleted: boolean): Promise<boolean> {
  const o = await getOrder(id);
  if (!o) return false;
  await writeJson(file(id), { ...o, deletedAt: deleted ? new Date().toISOString() : null });
  return true;
}

export async function listOrders(): Promise<Order[]> {
  const names = (await listNames(ORDERS_DIR)).filter((f) => f.endsWith(".json"));
  const all = await Promise.all(names.map((n) => readJson<Order>(path.join(ORDERS_DIR, n))));
  return all.filter((o): o is Order => !!o).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export { ORDER_STATUS_LABEL, applyPaymentStatus, type Order, type OrderStatus } from "../payment/orderState";
