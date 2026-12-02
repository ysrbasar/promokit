import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Görseller yerel olarak indirilmediyse kaynak alan adlarından sunulur.
    remotePatterns: [
      { protocol: "https", hostname: "www.ipromosyon.com" },
      { protocol: "https", hostname: "www.promosyonfirma.com" },
    ],
  },
  // Turbopack/monorepo kökü: üst klasördeki form360 projesinden ayrık tut.
  outputFileTracingRoot: __dirname,
  // Depodaki başlangıç kataloğu sunucu paketine girsin (Netlify vb.). runtime/ ve private/ asla dahil edilmez.
  outputFileTracingIncludes: { "/**/*": ["./data/*.json"] },
  outputFileTracingExcludes: { "/**/*": ["./data/private/**", "./data/runtime/**"] },
  /**
   * Hız: herkese açık sayfalar Netlify CDN'de 10 dk önbellekte tutulur; süre dolunca ziyaretçiye
   * önbellekteki sayfa hemen verilir ve arka planda yenilenir (stale-while-revalidate). Böylece
   * sunucunun "soğuk" açılışı ziyaretçiye yansımaz. Stok ~30 dk'da bir güncellendiği için 10 dk yeterli.
   * Yönetim paneli, API (ürün listesi hariç), sepet, ödeme ve teklif sayfaları önbelleğe alınmaz.
   * Yönetici değişikliklerinde önbellek temizlenir (src/lib/server/cdnCache.ts).
   */
  async headers() {
    const cdn = [
      { key: "Netlify-CDN-Cache-Control", value: "public, s-maxage=600, stale-while-revalidate=604800, durable" },
      // Katalog filtreleri (?kategori=…&page=…) ayrı sayfalar olarak önbelleğe girsin
      { key: "Netlify-Vary", value: "query" },
    ];
    return [
      { source: "/((?!admin|api|sepet|odeme|teklif|favoriler|kitim|_next).*)", headers: cdn },
      { source: "/api/products", headers: cdn },
    ];
  },
};

export default config;
