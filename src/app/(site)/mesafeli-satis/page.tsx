import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Prose } from "@/components/layout/Prose";
import { Container } from "@/components/ui/primitives";
import { COMPANY, SITE_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Ön Bilgilendirme ve Mesafeli Satış Sözleşmesi", alternates: { canonical: "/mesafeli-satis" } };

/** Şirket bilgisi Netlify ortam değişkenlerinden gelir; eksikse müşteriye köşeli parantezli yer tutucu görünür */
const v = (x: string | null, label: string) => x ?? `[${label}]`;

/**
 * 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği'ne göre
 * ön bilgilendirme formu ve mesafeli satış sözleşmesi. Sitedeki ödeme akışına göre yazılmıştır:
 * kartla ödeme Ödemeix üzerinden, fiyatlar KDV dahil tahsil edilir, kişiye/kuruma özel baskılı ürünlerde cayma hakkı yoktur.
 */
export default function DistanceSalesPage() {
  const seller = v(COMPANY.name, "Satıcı unvanı");
  const site = SITE_URL.replace(/^https?:\/\//, "");
  return (
    <>
      <PageHeader eyebrow="Yasal" title="Ön bilgilendirme formu ve mesafeli satış sözleşmesi" />
      <Container className="py-16 pb-28">
        <Prose>
          <p>
            Bu metin, {site} adresli internet sitesi (&quot;Site&quot;) üzerinden kartla ödenerek verilen siparişlere uygulanır. Teklif formu ile iletilen talepler bir satış sözleşmesi doğurmaz; bu taleplerde
            satış, taraflarca ayrıca onaylanan teklif ve fatura üzerinden yapılır.
          </p>

          <h2>Bölüm A — Ön bilgilendirme formu</h2>

          <h3>A.1 Satıcı bilgileri</h3>
          <ul>
            <li>Unvan: {seller}</li>
            <li>Adres: {v(COMPANY.address, "Açık adres")}</li>
            <li>Telefon: {v(COMPANY.phone, "Telefon")}</li>
            <li>E-posta: {v(COMPANY.email, "E-posta")}</li>
            <li>Vergi dairesi / no: {v(COMPANY.taxId, "Vergi dairesi ve numarası")}</li>
            {COMPANY.mersis && <li>MERSİS no: {COMPANY.mersis}</li>}
          </ul>

          <h3>A.2 Ürünler ve fiyat</h3>
          <p>
            Sipariş edilen ürünlerin adı, kodu, rengi/seçeneği, adedi, birim fiyatı, KDV tutarı ve ödenecek toplam tutar, ödeme adımından hemen önce sipariş özetinde gösterilir. Sitede listelenen fiyatlar
            aksi belirtilmedikçe KDV hariçtir; kartla tahsil edilen tutar KDV dahildir. Sipariş özetinde ayrıca gösterilmedikçe teslimat (kargo) bedeli fiyata dahildir ve alıcıdan ayrıca istenmez.
          </p>
          <p>Ürün görselleri temsilidir; renk tonları ekran ayarlarına göre küçük farklılık gösterebilir. Ürünler, aksi belirtilmedikçe logo baskısı olmadan (logosuz) satılır.</p>

          <h3>A.3 Ödeme</h3>
          <p>
            Ödeme, Ödemeix altyapısının güvenli ödeme sayfasında banka/kredi kartı ile 3D Secure doğrulaması yapılarak alınır. Kart bilgileri Satıcı tarafından görülmez ve saklanmaz. Taksit seçenekleri ve
            varsa vade farkı, ödeme onaylanmadan önce ödeme sayfasında gösterilir.
          </p>

          <h3>A.4 Teslimat</h3>
          <p>
            Stokta bulunan ürünler, ödemenin onaylanmasından itibaren en geç 30 gün içinde alıcının sipariş sırasında bildirdiği teslimat adresine kargo ile gönderilir. Tahmini teslim tarihi sipariş
            onayında bildirilir. Ürünün tedarikçide stokta kalmaması gibi nedenlerle teslimat imkânsızlaşırsa alıcı bu durumdan derhal haberdar edilir ve ödenen tutarın tamamı en geç 14 gün içinde aynı
            ödeme yöntemiyle iade edilir.
          </p>

          <h3>A.5 Cayma hakkı</h3>
          <p>
            Tüketici sıfatıyla alışveriş yapan alıcı, ürünü teslim aldığı tarihten itibaren <strong>14 gün</strong> içinde hiçbir gerekçe göstermeden ve cezai şart ödemeden sözleşmeden cayabilir. Birden
            fazla ürünün ayrı ayrı teslim edildiği siparişlerde süre, son ürünün teslim alındığı gün başlar.
          </p>
          <p>
            Cayma bildirimi, süre içinde {v(COMPANY.email, "e-posta")} adresine e-posta ile veya {v(COMPANY.address, "açık adres")} adresine yazılı olarak yapılır. Bildirimde sipariş numarası ile ad-soyad
            yer almalıdır.
          </p>
          <p>
            Alıcı, cayma bildiriminden itibaren 10 gün içinde ürünü kullanılmamış, eksiksiz ve yeniden satılabilir durumda, faturasıyla birlikte Satıcıya geri gönderir. Satıcının anlaşmalı kargo şirketiyle
            yapılan iadelerde gönderim bedeli Satıcıya aittir. Satıcı, cayma bildiriminin kendisine ulaşmasından itibaren 14 gün içinde ödenen tutarın tamamını, ödemenin yapıldığı kart ile ve alıcıya
            herhangi bir masraf yüklemeden iade eder.
          </p>

          <h3>A.6 Cayma hakkının kullanılamayacağı durumlar</h3>
          <p>Mesafeli Sözleşmeler Yönetmeliği m.15 uyarınca aşağıdaki hallerde cayma hakkı kullanılamaz:</p>
          <ul>
            <li>Alıcının istekleri veya kişisel ihtiyaçları doğrultusunda hazırlanan ürünler: logo, isim veya özel tasarım baskısı yapılan, kişiye/kuruma özel ambalajlanan ürünler ve kitler;</li>
            <li>Teslimden sonra ambalajı, bandı, mührü veya paketi açılmış olan ve iadesi sağlık ve hijyen açısından uygun olmayan ürünler;</li>
            <li>Teslimden sonra başka ürünlerle karışan ve doğası gereği ayrıştırılması mümkün olmayan ürünler.</li>
          </ul>
          <p>
            Ayrıca alıcı tacir veya kurum sıfatıyla, ticari ya da mesleki amaçla alım yapıyorsa işlem tüketici işlemi sayılmaz; bu durumda cayma hakkı ve tüketici mevzuatına özgü diğer hükümler
            uygulanmaz, genel hükümler geçerlidir.
          </p>

          <h3>A.7 Şikâyet ve başvuru</h3>
          <p>
            Talep ve şikâyetler için {v(COMPANY.email, "e-posta")} adresine veya {v(COMPANY.phone, "telefon")} numarasına başvurulabilir. Tüketiciler; Ticaret Bakanlığınca her yıl belirlenen parasal sınırlar
            dahilinde yerleşim yerlerindeki veya işlemin yapıldığı yerdeki Tüketici Hakem Heyetine, bu sınırları aşan uyuşmazlıklarda Tüketici Mahkemesine başvurabilir.
          </p>

          <h2>Bölüm B — Mesafeli satış sözleşmesi</h2>

          <h3>Madde 1 — Taraflar</h3>
          <p>
            <strong>Satıcı:</strong> Bölüm A.1&apos;de bilgileri yer alan {seller}.
            <br />
            <strong>Alıcı:</strong> Siparişi veren ve sipariş sırasında ad-soyad/unvan, e-posta, telefon ve teslimat bilgilerini bildiren gerçek veya tüzel kişi. Alıcının bilgileri sipariş kaydında ve sipariş
            onayında yer alır.
          </p>

          <h3>Madde 2 — Konu</h3>
          <p>
            Bu sözleşmenin konusu, alıcının Site üzerinden elektronik ortamda sipariş verip kartla bedelini ödediği ürünlerin satışı ve teslimi ile ilgili olarak, 6502 sayılı Tüketicinin Korunması Hakkında
            Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri gereğince tarafların hak ve yükümlülüklerinin belirlenmesidir.
          </p>

          <h3>Madde 3 — Sözleşme konusu ürünler</h3>
          <p>
            Ürünlerin cinsi, adedi, seçeneği, KDV dahil satış bedeli, ödeme şekli ve teslimat bilgileri, ödeme sırasında gösterilen sipariş özetinde ve sipariş onayında belirtildiği gibidir. Sipariş özeti bu sözleşmenin ayrılmaz parçasıdır.
          </p>

          <h3>Madde 4 — Sözleşmenin kurulması</h3>
          <p>
            Sözleşme, alıcının bu metni ve ön bilgilendirme formunu onaylayıp ödemeyi başarıyla tamamlamasıyla kurulur. Ödeme kart sağlayıcısı tarafından onaylanmazsa sözleşme kurulmamış sayılır. Satıcı,
            fiyatın veya stok bilgisinin açıkça hatalı gösterildiği durumlarda siparişi iptal edip ödenen tutarı en geç 14 gün içinde iade etme hakkını saklı tutar; bu durumda alıcı derhal bilgilendirilir.
          </p>

          <h3>Madde 5 — Satıcının yükümlülükleri</h3>
          <ul>
            <li>Ürünü siparişte belirtilen niteliklere uygun, sağlam ve eksiksiz olarak, varsa kullanım bilgileriyle birlikte teslim etmek;</li>
            <li>Teslimatı A.4&apos;te belirtilen süre içinde yapmak, süre aşılacaksa alıcıyı bilgilendirmek;</li>
            <li>Fatura veya fatura yerine geçen belgeyi ürünle birlikte ya da elektronik ortamda iletmek.</li>
          </ul>

          <h3>Madde 6 — Alıcının yükümlülükleri</h3>
          <ul>
            <li>Sipariş sırasında doğru ve eksiksiz iletişim, fatura ve teslimat bilgisi vermek;</li>
            <li>Ürünü teslim alırken ambalajı kontrol etmek; hasarlı paketi kargo görevlisine tutanak tutturarak teslim almamak. Hasarlı olduğu bilinerek teslim alınan ürünler için sorumluluk alıcıya
              geçer;</li>
            <li>Teslimat adresinde alıcının bulunmaması nedeniyle teslim edilemeyen ürünler için kargo şirketine süresi içinde başvurmak.</li>
          </ul>

          <h3>Madde 7 — Cayma hakkı ve iade</h3>
          <p>Cayma hakkının kullanımı, istisnaları ve iade süreci Bölüm A.5 ve A.6&apos;daki hükümlere tabidir.</p>

          <h3>Madde 8 — Ayıplı ürün</h3>
          <p>
            Teslim edilen ürün ayıplı ise alıcı, 6502 sayılı Kanun m.11 uyarınca sözleşmeden dönme, bedel indirimi, ücretsiz onarım veya ayıpsız misliyle değişim haklarından birini kullanabilir. Ayıplı ürünün
            iade gönderim bedeli Satıcıya aittir.
          </p>

          <h3>Madde 9 — Temerrüt</h3>
          <p>
            Kartla yapılan ödemelerde alıcının, ödemeyi daha sonra kart sahibi bankaya itiraz ederek haksız olarak geri çektirmesi halinde Satıcı ürünün iadesini veya bedelini talep etme hakkına sahiptir.
          </p>

          <h3>Madde 10 — Kişisel veriler</h3>
          <p>
            Alıcının kişisel verileri, siparişin alınması, teslimi ve faturalandırılması amacıyla <Link href="/kvkk">KVKK Aydınlatma Metni</Link>&apos;nde açıklandığı şekilde işlenir.
          </p>

          <h3>Madde 11 — Uyuşmazlık</h3>
          <p>
            Bu sözleşmeden doğan uyuşmazlıklarda, Ticaret Bakanlığınca ilan edilen parasal sınırlar dahilinde Tüketici Hakem Heyetleri, bu sınırları aşan uyuşmazlıklarda Tüketici Mahkemeleri yetkilidir.
            Tüketici işlemi sayılmayan alımlarda Satıcının merkezinin bulunduğu yer mahkemeleri ve icra daireleri yetkilidir.
          </p>

          <h3>Madde 12 — Yürürlük</h3>
          <p>
            Alıcı, ödeme öncesinde bu ön bilgilendirme formunu ve sözleşmeyi okuduğunu, içeriğini anladığını ve elektronik ortamda onayladığını kabul eder. Sözleşme ödemenin tamamlanmasıyla yürürlüğe
            girer; Satıcı tarafından sipariş kaydıyla birlikte saklanır ve alıcı talep ettiğinde e-posta ile iletilir.
          </p>
        </Prose>
      </Container>
    </>
  );
}
