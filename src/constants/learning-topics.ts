import type { CategoryId } from '@/constants/categories';
import { getColor, type ColorId } from '@/constants/colors';
import type { LearningTopicId } from '@/lib/harmony/types';

/**
 * Learning content shown next to suggestions and in the detail sheet.
 *
 * - `variants`: several one-line phrasings written with the user's own colors.
 *   The UI picks one per item group (see `pickVariant`), so the same sentence
 *   doesn't repeat on every row.
 * - `body` + `tip`: the detail sheet, kept to a few sentences on purpose:
 *   "learn without drowning in text".
 * - `kind`: color topics show the color wheel in the sheet; style topics don't.
 *
 * Never put a Turkish suffix directly after a color name ("Lacivert'in"):
 * labels are dropped into templates as-is.
 *
 * Sources for the styling content (60-30-10 and three-color rules, value
 * contrast, shoe anchoring, texture in low-contrast looks):
 * - https://www.stylist.co.uk/fashion/60-30-10-outfit-formula/1120653
 * - https://thevou.com/blog/three-colour-rule-style-guide-men/
 * - https://extension.usu.edu/research/principles-of-design
 * - https://blog.petitedressing.com/10-contrast-tips-stylists-use-to-build-strong-outfits/
 * - https://www.thefashionisto.com/?p=1418682
 * - https://www.oggusto.com/moda/stil/renk-cemberini-kullanarak-dogru-giyinme-rehberi
 */
export type LearningContext = { colors: ColorId[]; categories: CategoryId[] };

export type LearningContent = {
  kind: 'color' | 'style';
  title: string;
  variants: ((ctx: LearningContext) => string)[];
  body: string;
  tip: string;
};

const name = (id: ColorId | undefined) => (id ? getColor(id).label : '');
const lower = (id: ColorId | undefined) => name(id).toLocaleLowerCase('tr-TR');

/** "ayakkabıda" / "aksesuarda": locative forms written out, never generated. */
const IN_CATEGORY: Record<CategoryId, string> = {
  top: 'üst parçada',
  bottom: 'alt parçada',
  outerwear: 'dış giyimde',
  shoes: 'ayakkabıda',
  accessory: 'aksesuarda',
};

const COLOR_TOPICS = {
  neutral: {
    kind: 'color',
    title: 'Nötr renkler',
    variants: [
      ({ colors: [a, b] }) =>
        !b || a === b
          ? `${name(a)} nötr bir renk, her şeyle sakin bir uyum yakalar`
          : getColor(b).neutral
            ? `${name(a)} ve ${lower(b)} nötr: sakin ve dengeli bir ikili`
            : `${name(a)} nötr bir renk, ${lower(b)} ile rahatça uyar`,
      ({ colors: [a, b] }) =>
        !b || a === b
          ? `Baştan aşağı ${lower(a)}: sade ve bütünlüklü`
          : getColor(b).neutral
            ? `${name(a)} ile ${lower(b)}: zamansız, risksiz bir ikili`
            : `${name(a)} geri planda kalıyor, ${lower(b)} öne çıkıyor`,
      ({ colors: [a, b] }) =>
        !b || a === b
          ? `${name(a)} kombine sakin bir zemin hazırlıyor`
          : getColor(b).neutral
            ? `${name(a)} ve ${lower(b)} birbirini bastırmıyor: sade ve şık`
            : `${name(a)} gibi nötrler ${lower(b)} rengini dengeler`,
    ],
    body:
      'Siyah, beyaz, gri, lacivert ile bej ve kahve gibi toprak tonları "nötr" sayılır. ' +
      'Kendilerine dikkat çekmedikleri için hemen her renkle uyum sağlarlar ve canlı bir ' +
      'rengin öne çıkmasına alan açarlar.',
    tip: 'Kararsız kaldığında kombinin çoğunu nötr tut, renk için tek bir parça seç.',
  },
  monochrome: {
    kind: 'color',
    title: 'Monokrom (tek renk)',
    variants: [
      ({ colors: [a] }) => `Baştan aşağı ${lower(a)}: tek renk, güçlü bir görünüm`,
      ({ colors: [a] }) => `Tek renk kombin: ${lower(a)} bütünlük ve iddia katıyor`,
      ({ colors: [a] }) => `${name(a)} tekrar ediyor: monokrom ve kendinden emin`,
    ],
    body:
      'Aynı rengi birden fazla parçada kullanmak bütünlüklü ve iddialı bir görünüm verir. ' +
      'Canlı renklerde bu etki daha da güçlüdür.',
    tip: 'Farklı dokular (örgü, denim, deri) kullanırsan tek renk sıkıcı görünmez.',
  },
  'tone-on-tone': {
    kind: 'color',
    title: 'Ton-sür-ton',
    variants: [
      ({ colors: [a, b] }) => `${name(a)} ve ${lower(b)} aynı renk ailesinden: ton-sür-ton`,
      ({ colors: [a, b] }) => `${name(a)} ile ${lower(b)}: aynı rengin iki tonu, derinlik katıyor`,
      ({ colors: [a, b] }) => `Akraba renkler: ${lower(a)} ve ${lower(b)} kolayca uyuşuyor`,
    ],
    body:
      'Aynı rengin açık ve koyu tonlarını bir arada kullanmaya ton-sür-ton denir. ' +
      'Renkler zaten akraba olduğu için uyum kolay yakalanır; açıklık farkı ise kombine derinlik katar.',
    tip: 'Tonlar arasındaki fark ne kadar belirginse kombin o kadar canlı durur.',
  },
  analogous: {
    kind: 'color',
    title: 'Komşu renkler',
    variants: [
      ({ colors: [a, b] }) => `${name(a)} ve ${lower(b)} renk çemberinde komşu: doğal bir geçiş`,
      ({ colors: [a, b] }) => `${name(a)} ile ${lower(b)} yan yana renkler, göz yormadan uyuşuyor`,
      ({ colors: [a, b] }) => `Komşu renkler: ${lower(a)} ve ${lower(b)} yumuşak bir bütün oluşturuyor`,
    ],
    body:
      'Renk çemberinde yan yana duran renkler (kırmızı ile turuncu, mavi ile mor gibi) ' +
      'birbirine yumuşakça geçer. Bu yüzden göz yormayan, doğal bir uyum oluştururlar.',
    tip: 'Komşu renklerden birini baskın, diğerini yardımcı olarak kullan; istersen küçük bir zıt renk vurgusu ekle.',
  },
  complementary: {
    kind: 'color',
    title: 'Tamamlayıcı renkler',
    variants: [
      ({ colors: [a, b] }) => `${name(a)} ve ${lower(b)} çemberde karşı karşıya: birbirini öne çıkarır`,
      ({ colors: [a, b] }) => `Zıt renkler: ${lower(a)} ve ${lower(b)} birbirini daha canlı gösterir`,
      ({ colors: [a, b] }) => `${name(a)} ile ${lower(b)}: cesur, enerjik bir kontrast`,
    ],
    body:
      'Renk çemberinde karşılıklı duran renklere tamamlayıcı renkler denir (mavi ile turuncu, ' +
      'mor ile sarı gibi). Yan yana geldiklerinde birbirlerini daha canlı gösterirler ve ' +
      'dikkat çekici, enerjik bir kombin çıkar.',
    tip: 'Etkiyi dengelemek için birini büyük bir parçada, diğerini küçük bir parçada (ayakkabı, aksesuar) kullan.',
  },
  temperature: {
    kind: 'color',
    title: 'Sıcak ve soğuk renkler',
    variants: [
      ({ colors: [a, b] }) =>
        getColor(a).temperature === 'warm'
          ? `${name(a)} ve ${lower(b)} ikisi de sıcak renk: aynı enerjiyi taşıyorlar`
          : `${name(a)} ve ${lower(b)} ikisi de soğuk renk: sakin bir ikili`,
      ({ colors: [a, b] }) =>
        getColor(a).temperature === 'warm'
          ? `Sıcak renkler bir arada: ${lower(a)} ve ${lower(b)} canlı bir hava veriyor`
          : `Soğuk renkler bir arada: ${lower(a)} ve ${lower(b)} serin ve dingin`,
    ],
    body:
      'Renkler sıcak (kırmızı, turuncu, sarı) ve soğuk (mavi, yeşil, mor) olarak ikiye ayrılır. ' +
      'Aynı sıcaklıktaki renkler aynı havayı taşıdığı için birlikte uyumlu durur, ' +
      'ama tamamlayıcı ya da komşu renkler kadar güçlü bir etki bırakmaz.',
    tip: 'Sıcak renkler enerjik, soğuk renkler sakin bir etki bırakır; gününe göre seç.',
  },
  clash: {
    kind: 'color',
    title: 'Riskli eşleşme',
    variants: [
      ({ colors: [a, b] }) => `${name(a)} ve ${lower(b)} birlikte bağırabilir`,
      ({ colors: [a, b] }) => `${name(a)} ile ${lower(b)} dikkat çekmek için yarışıyor`,
      ({ colors: [a, b] }) => `${name(a)} ve ${lower(b)} arasına nötr bir parça iyi gelir`,
    ],
    body:
      'Renk çemberinde ne komşu ne de karşılıklı duran, üstelik biri sıcak biri soğuk iki ' +
      'canlı renk birbiriyle yarışır. Göz hangisine bakacağını bilemez ve kombin dağınık görünebilir.',
    tip: 'Bu iki rengi kullanmak istiyorsan araya nötr bir parça koy ya da birini aksesuarda kullan.',
  },
  busy: {
    kind: 'color',
    title: 'Çok fazla renk',
    variants: [
      ({ colors }) => `${colors.length} farklı canlı renk bir arada: kombin kalabalık görünebilir`,
      ({ colors }) => `${colors.length} canlı renk aynı anda konuşuyor: birini nötrle değiştirmeyi dene`,
    ],
    body:
      'Bir kombinde üç ya da daha fazla canlı renk olduğunda parçalar birbirinin önüne geçer. ' +
      'Genelde en fazla iki canlı renk ve yanında nötrler kullanmak daha dengeli durur.',
    tip: 'Canlı parçalardan birini nötr bir parçayla değiştirmeyi dene.',
  },
} satisfies Record<string, LearningContent>;

const STYLE_TOPICS = {
  'color-echo': {
    kind: 'style',
    title: 'Renk tekrarı',
    variants: [
      ({ colors: [a] }) => `${name(a)} iki parçada tekrar ediyor: kombin birbirine bağlanıyor`,
      ({ colors: [a] }) => `${name(a)} rengini tekrar etmek parçaları bir araya topluyor`,
      ({ colors: [a] }) => `Tekrarlanan renk (${lower(a)}) kombini planlı gösteriyor`,
    ],
    body:
      'Bir rengi kombinin farklı yerlerinde tekrar etmek, örneğin gömleğin desenindeki rengi ' +
      'ayakkabıda kullanmak, parçalar arasında görünmez bir bağ kurar. Kombin tesadüfi değil, ' +
      'düşünülmüş görünür.',
    tip: 'Desenli bir parça giydiğinde diğer parçaları desendeki renklerden seç.',
  },
  'framing-layer': {
    kind: 'style',
    title: 'Nötr dış katman',
    variants: [
      ({ colors: [a, b] }) => `${name(a)} dış katman, altındaki ${lower(b)} rengini çerçeveliyor`,
      () => 'Nötr dış giyim, renkli üstü sakinleştirip öne çıkarıyor',
    ],
    body:
      'Ceket, kaban gibi dış giyim kombinin en büyük yüzeyidir. Nötr bir dış katman, ' +
      'altındaki renkli parçayı bir çerçeve gibi sarar: renk görünür ama kombine hâkim olmaz.',
    tip: 'Renkli bir üst giydiğinde dış katmanı nötr seçmek kombini her ortama uygun hâle getirir.',
  },
  'value-contrast-classic': {
    kind: 'style',
    title: 'Açık-koyu dengesi',
    variants: [
      () => 'Açık üst, koyu alt: klasik ve dengeli bir oran',
      () => 'Üstte açık, altta koyu ton: bakış doğal olarak yukarı çekilir',
      ({ colors: [a, b] }) => `${name(a)} üst ile ${lower(b)} alt arasındaki ton farkı kombine netlik katıyor`,
    ],
    body:
      'Bir kombinde yalnızca renk değil, renklerin ne kadar açık ya da koyu olduğu da önemlidir. ' +
      'Üstte açık, altta koyu ton en klasik dengedir: alt kısım kombini "oturtur", bakış yüze doğru çekilir.',
    tip: 'Ayakkabıyı alt parçayla aynı koyulukta seçersen bu denge daha da güçlenir.',
  },
  'value-contrast-reverse': {
    kind: 'style',
    title: 'Ters denge',
    variants: [
      () => 'Koyu üst, açık alt: klasiği bozan, modern bir tercih',
      () => 'Üstte koyu, altta açık ton: cesur ve bilinçli bir oran',
    ],
    body:
      'Geleneksel kural "açık üst, koyu alt" der. Bunun tersi de bilinçli yapıldığında modern ' +
      've kendinden emin durur. Önemli olan iki yarım arasında belirgin bir ton farkı olması.',
    tip: 'Ters dengede ayakkabıyı üst parçanın tonundan seçmek kombini bağlar.',
  },
  'long-line': {
    kind: 'style',
    title: 'Uzun hat',
    variants: [
      () => 'Alt parça ve ayakkabı aynı koyulukta: bacak hattı uzun görünür',
      ({ colors: [a, b] }) => `${name(a)} alt ve ${lower(b)} ayakkabı kesintisiz bir hat çiziyor`,
    ],
    body:
      'Alt parça ile ayakkabı benzer koyulukta olduğunda göz arada bir çizgiye takılmaz. ' +
      'Bacaklar daha uzun, kombin daha derli toplu görünür.',
    tip: 'Koyu altla koyu, açık altla açık ayakkabı seç.',
  },
  'accent-small': {
    kind: 'style',
    title: 'Küçük parçada renk',
    variants: [
      ({ categories: [c] }) => `Renk ${IN_CATEGORY[c ?? 'accessory']}: risk almadan canlılık katıyor`,
      ({ colors: [a], categories: [c] }) =>
        `Kombinin renkli noktası ${IN_CATEGORY[c ?? 'accessory']} (${lower(a)}): sade ama sıkıcı değil`,
    ],
    body:
      'Renk denemek istiyor ama emin değilsen rengi küçük bir parçaya (ayakkabı, çanta, şapka, atkı) ' +
      'taşı. Nötr bir kombinde tek bir renkli detay hem dikkat çeker hem de risksizdir.',
    tip: 'Aynı rengi bir küçük parçada daha tekrar edersen (ör. çanta ve ayakkabı) kombin daha planlı görünür.',
  },
  'rule-60-30-10': {
    kind: 'style',
    title: '60-30-10 kuralı',
    variants: [
      ({ colors: [a] }) => `60-30-10 dengesi: nötrler zemin, ${lower(a)} vurgu rengi`,
      ({ colors: [a] }) => `Kombinin çoğu nötr, vurgu ${lower(a)}: dengeli bir oran`,
    ],
    body:
      'İç mimarlıktan gelen bu kural kombini üç orana böler: yaklaşık %60 ana renk (genelde nötr), ' +
      '%30 yardımcı renk ve %10 vurgu. Oranlar kesin ölçü değil; bir rengin baskın, birinin ' +
      'yardımcı, birinin de küçük bir vurgu olması yeter.',
    tip: 'Vurgu rengini kombinin en küçük parçasında kullanırsan bakış oraya yönelir.',
  },
  'neutral-anchor': {
    kind: 'style',
    title: 'Nötr ayakkabı',
    variants: [
      ({ colors: [a] }) => `${name(a)} ayakkabı kombini toparlayan bir çapa gibi`,
      () => 'Nötr ayakkabı, renkli parçaya alan açıyor',
    ],
    body:
      'Siyah, kahverengi, beyaz, lacivert gibi nötr ayakkabılar neredeyse her kombine uyar. ' +
      'Renkli bir üst ya da alt giydiğinde ayakkabıyı nötr tutmak bakışı asıl parçada bırakır.',
    tip: 'Dolabında en az bir koyu ve bir açık renk nötr ayakkabı bulundurmak çoğu kombini kurtarır.',
  },
  texture: {
    kind: 'style',
    title: 'Doku ile oyna',
    variants: [
      () => 'Renkler sade; farklı dokular (örgü, denim, deri) kombini canlandırır',
      () => 'Renk kontrastı az olduğunda fark yaratan şey doku',
    ],
    body:
      'Renk kontrastı az olduğunda (tamamen nötr ya da tek renk kombinler) göz dokuya bakar. ' +
      'Aynı rengi örgü, denim, deri ya da keten gibi farklı dokularda kullanmak düz görünümü kırar.',
    tip: 'Ağır dokulu bir üstü (kalın örgü) daha hafif bir altla dengele, ya da tam tersi.',
  },
  'three-colors': {
    kind: 'style',
    title: 'Üç renk kuralı',
    variants: [
      ({ colors }) => `Kombinde ${colors.length} renk var: üç renk kuralı içinde, sade ve dengeli`,
      () => 'En fazla üç renk: dikkat çekici ama kaotik değil',
    ],
    body:
      'Bir kombinde en fazla üç rengi (nötrler dahil) kullanmak, kaotik görünmeden dikkat çekici ' +
      'bir stil sağlar. Renk sayısı arttıkça her parçanın ayrı ayrı bağırma riski artar.',
    tip: 'Renkleri sayarken desenlerdeki renkleri de hesaba kat.',
  },
} satisfies Record<string, LearningContent>;

export const LEARNING_TOPICS: Record<LearningTopicId, LearningContent> = {
  ...COLOR_TOPICS,
  ...STYLE_TOPICS,
};

export function isLearningTopicId(value: string | undefined): value is LearningTopicId {
  return value !== undefined && value in LEARNING_TOPICS;
}

/** The one-line text for a topic, using a stable variant index. */
export function topicText(topic: LearningTopicId, ctx: LearningContext, variant: number): string {
  const { variants } = LEARNING_TOPICS[topic];
  return variants[((variant % variants.length) + variants.length) % variants.length](ctx);
}
