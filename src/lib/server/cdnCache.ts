import "server-only";

/**
 * Site sayfaları Netlify CDN'de kısa süre önbelleğe alınır (next.config.ts → headers).
 * Yönetici ürün/ayar/kit değiştirdiğinde değişiklik beklemeden görünsün diye önbellek temizlenir.
 * Netlify dışında (yerelde) hiçbir şey yapmaz; hata sayfa isteğini asla düşürmez.
 */
export async function purgeSiteCache(): Promise<void> {
  if (!process.env.NETLIFY && !process.env.SITE_ID) return;
  try {
    const { purgeCache } = await import("@netlify/functions");
    await purgeCache();
  } catch (e) {
    console.error("[önbellek] temizlenemedi:", (e as Error).message);
  }
}
