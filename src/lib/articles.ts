import type { Lang } from "./types";

/**
 * Foydali maqolalar (SEO). Matn ikki tilda; jadval va narxlar sahifada bazadagi mahsulotlardan olinadi,
 * shuning uchun narx o'zgarsa maqolani tahrirlash shart emas.
 *
 * Blok turlari:
 *  p     — oddiy paragraf
 *  list  — ro'yxat
 *  sizes — o'lchamlar jadvali (bazadan: o'lcham, izolyatsiya qalinligi, misol plitalar, narxlar)
 *  rate  — 1 m² ga sarf jadvali (kalkulyator bilan bir xil qoidalar)
 *  links — kalkulyator / katalog / o'rnatish tugmalari
 */
export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "sizes" }
  | { type: "rate" }
  | { type: "links" };

export type ArticleSection = { h2: string; blocks: ArticleBlock[] };

export type ArticleText = {
  /** Brauzer sarlavhasi va Google'dagi ko'k sarlavha (sayt nomi oxiriga avtomatik qo'shiladi) */
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  /** Maqolalar ro'yxatidagi qisqa tavsif */
  teaser: string;
  sections: ArticleSection[];
};

export type Article = {
  slug: string;
  published: string;
  updated: string;
  text: Record<Lang, ArticleText>;
};

export const ARTICLES: Article[] = [
  {
    slug: "dyubel-zont-olchamini-tanlash",
    published: "2026-11-06",
    updated: "2026-11-06",
    text: {
      uz: {
        metaTitle: "Qaysi o‘lchamdagi dyubel-zont kerak: jadval, 1 m² ga sarf va narxi",
        metaDescription:
          "Dyubel-zont uzunligini izolyatsiya qalinligi bo‘yicha tanlash: 8×135, 8×155, 8×185 jadvali, 1 m² ga nechta dyubel kerakligi va Toshkentdagi narxlar.",
        h1: "Qaysi o‘lchamdagi dyubel-zont kerak?",
        lead:
          "Fasadni tosh paxta yoki penoplast bilan isitayotganda eng ko‘p beriladigan savol — qaysi uzunlikdagi dyubel-zont olish kerak. Qisqa dyubel plitani ushlab turolmaydi, haddan tashqari uzuni esa ortiqcha xarajat. Quyida o‘lchamni bir daqiqada tanlash usuli.",
        teaser: "Izolyatsiya qalinligi bo‘yicha jadval, 1 m² ga nechta dona kerakligi va narxlar.",
        sections: [
          {
            h2: "Dyubel-zont nima?",
            blocks: [
              {
                type: "p",
                text: "Dyubel-zont (tarelkali dyubel, «zontik») — issiqlik izolyatsiyasi plitalarini devorga mahkamlaydigan plastik dyubel. Keng qalpog‘i plitani katta yuza bilan bosib turadi, ichiga qoqiladigan metall mix esa dyubel uchini devor ichida ochib, mahkam qotiradi.",
              },
              {
                type: "p",
                text: "O‘lcham ikki raqam bilan yoziladi. Masalan, 8×155 da 8 — diametri (8 mm parma kerak), 155 — uzunligi, millimetrda. Woolstone dyubel-zontlari metall mix bilan komplekt sotiladi: pachkada 500 dona dyubel va 500 dona mix.",
              },
            ],
          },
          {
            h2: "Uzunlikni hisoblash qoidasi",
            blocks: [
              { type: "p", text: "Dyubel uzunligi = izolyatsiya qalinligi + yelim qatlami (~10 mm) + devorga kirish (~50 mm)." },
              {
                type: "p",
                text: "Misol: 100 mm qalinlikdagi plita uchun 100 + 10 + 50 = 160 mm kerak. 8×155 yetmaydi, shuning uchun 8×185 olinadi.",
              },
              {
                type: "list",
                items: [
                  "Devor eski shtukaturka bilan qoplangan bo‘lsa, shtukaturka qalinligini ham qo‘shing.",
                  "Gazoblok va penoblok kabi g‘ovak devorlarda dyubel chuqurroq kirishi kerak — shubha bo‘lsa, bir o‘lcham uzunrog‘ini oling yoki menejerdan so‘rang.",
                ],
              },
            ],
          },
          {
            h2: "Izolyatsiya qalinligi bo‘yicha jadval",
            blocks: [{ type: "sizes" }],
          },
          {
            h2: "1 m² ga nechta dyubel kerak?",
            blocks: [
              { type: "rate" },
              {
                type: "p",
                text: "Kesish va burchaklar uchun 5% zaxira qo‘shing. Misol: 2 qavatli uy, 120 m² devor — 120 × 5 = 600 dona, zaxira bilan 630 dona, ya’ni 2 pachka.",
              },
              { type: "links" },
            ],
          },
          {
            h2: "Dyubel-zont narxi Toshkentda",
            blocks: [
              {
                type: "p",
                text: "Narxlar saytda ochiq: yuqoridagi jadvalda 1 dona va 1 pachka narxi bor. Ko‘p pachka oladigan quruvchilar va do‘konlar uchun narx alohida kelishiladi — «Ulgurji va dilerlik» bo‘limidan ariza qoldiring.",
              },
              {
                type: "p",
                text: "Buyurtmani saytda berasiz va Toshkent, Yakkasaroy tumani, Bobur ko‘chasi 72-74B manzilidan olib ketasiz (yetkazib berish yo‘q). To‘lov: Click yoki perechisleniye.",
              },
            ],
          },
          {
            h2: "Ko‘p uchraydigan xatolar",
            blocks: [
              {
                type: "list",
                items: [
                  "Yelim qotmasdan dyubel qoqish — plita siljiydi. Dyubellarni odatda 1–3 kundan keyin o‘rnating.",
                  "Teshikni sayoz ochish — mix oxirigacha kirmaydi. Teshik dyubel uzunligidan 10–15 mm chuqurroq bo‘lsin.",
                  "Bino burchaklari va chetlarida kam dyubel qo‘yish — shamol yuki eng katta joy, u yerda zichroq qo‘ying.",
                ],
              },
            ],
          },
        ],
      },
      ru: {
        metaTitle: "Какой дюбель для утеплителя выбрать: размеры, расход на 1 м² и цена",
        metaDescription:
          "Как подобрать длину дюбеля-зонтика по толщине утеплителя: таблица 8×135, 8×155, 8×185, сколько дюбелей нужно на 1 м² и цены в Ташкенте.",
        h1: "Какой размер дюбеля-зонтика нужен?",
        lead:
          "При утеплении фасада минватой или пенопластом чаще всего спрашивают, какой длины нужен дюбель-зонтик. Короткий дюбель не удержит плиту, слишком длинный — лишние расходы. Ниже — как выбрать размер за минуту.",
        teaser: "Таблица по толщине утеплителя, расход на 1 м² и цены.",
        sections: [
          {
            h2: "Что такое дюбель-зонтик?",
            blocks: [
              {
                type: "p",
                text: "Дюбель-зонтик (тарельчатый дюбель) — пластиковый дюбель для крепления теплоизоляционных плит к стене. Широкая шляпка прижимает плиту большой площадью, а забитый металлический гвоздь распирает конец дюбеля внутри стены и надёжно его фиксирует.",
              },
              {
                type: "p",
                text: "Размер пишут двумя числами. Например, в 8×155: 8 — диаметр (нужно сверло 8 мм), 155 — длина в миллиметрах. Дюбели-зонтики Woolstone продаются в комплекте с металлическим гвоздём: 500 дюбелей и 500 гвоздей в пачке.",
              },
            ],
          },
          {
            h2: "Как рассчитать длину",
            blocks: [
              { type: "p", text: "Длина дюбеля = толщина утеплителя + слой клея (~10 мм) + заглубление в стену (~50 мм)." },
              {
                type: "p",
                text: "Пример: для плиты 100 мм нужно 100 + 10 + 50 = 160 мм. 8×155 не хватит, поэтому берут 8×185.",
              },
              {
                type: "list",
                items: [
                  "Если на стене старая штукатурка, прибавьте и её толщину.",
                  "В пористых стенах — газоблок, пеноблок — дюбель должен заходить глубже: если сомневаетесь, возьмите размер длиннее или спросите менеджера.",
                ],
              },
            ],
          },
          {
            h2: "Таблица по толщине утеплителя",
            blocks: [{ type: "sizes" }],
          },
          {
            h2: "Сколько дюбелей нужно на 1 м²?",
            blocks: [
              { type: "rate" },
              {
                type: "p",
                text: "Добавьте 5% запаса на подрезку и углы. Пример: двухэтажный дом, 120 м² стен — 120 × 5 = 600 шт, с запасом 630 шт, то есть 2 пачки.",
              },
              { type: "links" },
            ],
          },
          {
            h2: "Цена дюбеля-зонтика в Ташкенте",
            blocks: [
              {
                type: "p",
                text: "Цены открыты: в таблице выше — цена за штуку и за пачку. Для строителей и магазинов, которые берут много пачек, цена обсуждается отдельно — оставьте заявку в разделе «Опт и дилерство».",
              },
              {
                type: "p",
                text: "Заказ оформляете на сайте и забираете по адресу: Ташкент, Яккасарайский район, ул. Бабура 72-74Б (доставки нет). Оплата: Click или перечисление.",
              },
            ],
          },
          {
            h2: "Частые ошибки",
            blocks: [
              {
                type: "list",
                items: [
                  "Забивать дюбели, пока клей не схватился, — плита сместится. Обычно дюбели ставят через 1–3 дня.",
                  "Сверлить неглубоко — гвоздь не заходит до конца. Отверстие должно быть на 10–15 мм глубже длины дюбеля.",
                  "Ставить мало дюбелей на углах и краях здания — там самая большая ветровая нагрузка, ставьте чаще.",
                ],
              },
            ],
          },
        ],
      },
    },
  },
  {
    slug: "dyubel-zont-narxi",
    published: "2026-11-16",
    updated: "2026-11-16",
    text: {
      uz: {
        metaTitle: "Dyubel-zont narxi 2026: dona va pachka narxlari, xarajat hisobi",
        metaDescription:
          "Dyubel-zont 8×135, 8×155, 8×185 narxlari: 1 dona va 500 donalik pachka. Uy fasadi uchun nechta pachka kerakligini hisoblash misollari, ulgurji narx va Toshkentda qayerdan olish.",
        h1: "Dyubel-zont narxi: 2026-yilgi narxlar va xarajat hisobi",
        lead:
          "Fasadni isitishda dyubel-zont — xarajatning kichik, lekin majburiy qismi. Quyida Woolstone dyubel-zontlarining amaldagi narxlari, narxga nimalar ta’sir qilishi va uyingiz uchun nechta pachka kerakligini hisoblash misollari keltirilgan.",
        teaser: "1 dona va pachka narxlari, uy uchun nechta pachka kerakligi misollari va ulgurji narx.",
        sections: [
          {
            h2: "Amaldagi narxlar",
            blocks: [
              { type: "p", text: "Narxlar saytdagi mahsulotlardan olinadi, shuning uchun bu jadval har doim yangilangan. Har bir o‘lchamda 1 dona va 1 pachka narxi ko‘rsatilgan." },
              { type: "sizes" },
              { type: "p", text: "Dyubellar faqat pachkada sotiladi: 1 pachkada 500 dona dyubel va 500 dona metall mix. Mix narxga kiritilgan — uni alohida sotib olish shart emas." },
            ],
          },
          {
            h2: "Narxga nimalar ta’sir qiladi?",
            blocks: [
              {
                type: "list",
                items: [
                  "Uzunlik. Dyubel qancha uzun bo‘lsa, unga shuncha ko‘p plastik va metall ketadi, shuning uchun 8×185 8×135 dan qimmatroq. Keragidan uzun dyubel olish — ortiqcha xarajat.",
                  "Mix turi. Metall mixli dyubel plastik mixlisidan qimmatroq, lekin plitani mahkamroq ushlaydi. Tosh paxta va baland binolar uchun aynan metall mix tavsiya etiladi.",
                  "Hajm. Ko‘p pachka oladigan quruvchilar va do‘konlar uchun narx alohida kelishiladi.",
                ],
              },
            ],
          },
          {
            h2: "Uyingiz uchun nechta pachka kerak: misollar",
            blocks: [
              {
                type: "p",
                text: "Hisoblash tartibi oddiy: devor yuzasi (m²) × 1 m² ga dyubel soni + 5% zaxira = kerakli dona. Uni 500 ga bo‘lib, yuqoriga yaxlitlasangiz — pachka soni chiqadi. 1 m² ga 1–2 qavatli uyda 5 dona, 3–9 qavatli binoda 6 dona, undan baland binolarda va burchaklarda 8 dona qo‘yiladi.",
              },
              {
                type: "list",
                items: [
                  "1 qavatli uy, 80 m² devor, 50 mm penoplast: 80 × 5 = 400 dona, zaxira bilan 420 dona → 1 pachka 8×135.",
                  "2 qavatli uy, 150 m² devor, 100 mm tosh paxta: 150 × 5 = 750 dona, zaxira bilan 788 dona → 2 pachka 8×185.",
                  "5 qavatli bino, 600 m² devor, 80 mm tosh paxta: 600 × 6 = 3600 dona, zaxira bilan 3780 dona → 8 pachka 8×155.",
                ],
              },
              {
                type: "p",
                text: "Jami summani pachka sonini jadvaldagi pachka narxiga ko‘paytirib bilasiz. Kalkulyator buni o‘zi hisoblaydi: maydon va izolyatsiya qalinligini kiritsangiz, o‘lcham, pachka soni va jami narxni darhol ko‘rsatadi.",
              },
              { type: "links" },
            ],
          },
          {
            h2: "Qayerdan va qanday sotib olish mumkin?",
            blocks: [
              {
                type: "p",
                text: "Buyurtmani dyubel.shop saytida berasiz: o‘lcham va pachka sonini tanlab, savatcha orqali rasmiylashtirasiz. Mahsulotni Toshkent, Yakkasaroy tumani, Bobur ko‘chasi 72-74B manzilidan olib ketasiz — yetkazib berish yo‘q.",
              },
              {
                type: "p",
                text: "To‘lov: saytda onlayn yoki perechisleniye orqali. Kompaniyalarga hisob-faktura beriladi. Katta hajm uchun «Ulgurji va dilerlik» bo‘limidan ariza qoldiring — narx alohida kelishiladi.",
              },
            ],
          },
        ],
      },
      ru: {
        metaTitle: "Цена дюбеля-зонтика 2026: за штуку и за пачку, расчёт расходов",
        metaDescription:
          "Цены на дюбели-зонтики 8×135, 8×155, 8×185: за 1 штуку и за пачку 500 шт. Примеры расчёта, сколько пачек нужно на фасад дома, оптовая цена и где купить в Ташкенте.",
        h1: "Цена дюбеля-зонтика: цены 2026 года и расчёт расходов",
        lead:
          "При утеплении фасада дюбели — небольшая, но обязательная статья расходов. Ниже — актуальные цены на дюбели-зонтики Woolstone, от чего зависит цена и примеры расчёта, сколько пачек нужно для вашего дома.",
        teaser: "Цены за штуку и за пачку, примеры расчёта количества пачек для дома и оптовая цена.",
        sections: [
          {
            h2: "Актуальные цены",
            blocks: [
              { type: "p", text: "Цены берутся из товаров на сайте, поэтому таблица всегда актуальна. Для каждого размера указана цена за 1 штуку и за 1 пачку." },
              { type: "sizes" },
              { type: "p", text: "Дюбели продаются только пачками: в пачке 500 дюбелей и 500 металлических гвоздей. Гвоздь входит в цену — покупать его отдельно не нужно." },
            ],
          },
          {
            h2: "От чего зависит цена?",
            blocks: [
              {
                type: "list",
                items: [
                  "Длина. Чем длиннее дюбель, тем больше на него уходит пластика и металла, поэтому 8×185 дороже 8×135. Брать дюбель длиннее, чем нужно, — лишние расходы.",
                  "Тип гвоздя. Дюбель с металлическим гвоздём дороже, чем с пластиковым, но держит плиту надёжнее. Для минваты и высотных зданий рекомендуют именно металлический гвоздь.",
                  "Объём. Для строителей и магазинов, которые берут много пачек, цена обсуждается отдельно.",
                ],
              },
            ],
          },
          {
            h2: "Сколько пачек нужно для дома: примеры",
            blocks: [
              {
                type: "p",
                text: "Порядок расчёта простой: площадь стен (м²) × количество дюбелей на 1 м² + 5% запаса = нужное количество штук. Разделите его на 500 и округлите вверх — получится число пачек. На 1 м² ставят 5 дюбелей для дома в 1–2 этажа, 6 — для здания в 3–9 этажей, 8 — для более высоких зданий и на углах.",
              },
              {
                type: "list",
                items: [
                  "Дом в 1 этаж, 80 м² стен, пенопласт 50 мм: 80 × 5 = 400 шт, с запасом 420 шт → 1 пачка 8×135.",
                  "Дом в 2 этажа, 150 м² стен, минвата 100 мм: 150 × 5 = 750 шт, с запасом 788 шт → 2 пачки 8×185.",
                  "Здание в 5 этажей, 600 м² стен, минвата 80 мм: 600 × 6 = 3600 шт, с запасом 3780 шт → 8 пачек 8×155.",
                ],
              },
              {
                type: "p",
                text: "Итоговую сумму узнаете, умножив число пачек на цену пачки из таблицы. Калькулятор считает это сам: введите площадь и толщину утеплителя — он сразу покажет размер, количество пачек и общую стоимость.",
              },
              { type: "links" },
            ],
          },
          {
            h2: "Где и как купить?",
            blocks: [
              {
                type: "p",
                text: "Заказ оформляете на сайте dyubel.shop: выбираете размер и количество пачек и оформляете через корзину. Забираете по адресу: Ташкент, Яккасарайский район, ул. Бабура 72-74Б — доставки нет.",
              },
              {
                type: "p",
                text: "Оплата: онлайн на сайте или перечислением. Компаниям выставляется счёт-фактура. Для больших объёмов оставьте заявку в разделе «Опт и дилерство» — цена обсуждается отдельно.",
              },
            ],
          },
        ],
      },
    },
  },
  {
    slug: "tosh-paxta-yoki-penoplast",
    published: "2026-11-16",
    updated: "2026-11-16",
    text: {
      uz: {
        metaTitle: "Tosh paxta yoki penoplast: fasad uchun qaysi biri yaxshi?",
        metaDescription:
          "Tosh paxta va penoplastni taqqoslash: yong‘in xavfsizligi, bug‘ o‘tkazuvchanlik, og‘irlik va narx. Qaysi biri qaysi uy uchun mos va qanday dyubel kerak.",
        h1: "Tosh paxta yoki penoplast: fasad uchun qaysi biri yaxshi?",
        lead:
          "Uyni tashqaridan isitishda ikki material eng ko‘p ishlatiladi: tosh paxta (bazalt paxta) va penoplast. Ikkalasi ham issiqlikni yaxshi saqlaydi, lekin yong‘in xavfsizligi, og‘irligi, narxi va o‘rnatilishi bo‘yicha farq qiladi. Quyida qisqa taqqoslash.",
        teaser: "Yong‘in xavfsizligi, og‘irlik va narx bo‘yicha taqqoslash va qanday dyubel kerakligi.",
        sections: [
          {
            h2: "Tosh paxta",
            blocks: [
              { type: "p", text: "Tosh paxta — bazalt toshidan olinadigan tolali material. Fasad uchun maxsus zich (qattiq) plitalar ishlatiladi." },
              {
                type: "list",
                items: [
                  "Yonmaydi va olov tarqalishini to‘xtatadi. Shuning uchun ko‘p qavatli binolarda ko‘pincha aynan tosh paxta tanlanadi.",
                  "Bug‘ o‘tkazadi — devordagi namlik tashqariga chiqib ketadi, devor «nafas oladi».",
                  "Shovqinni yaxshi yutadi.",
                  "Penoplastdan og‘irroq va qimmatroq. U bilan qo‘lqop va niqobda ishlash kerak.",
                ],
              },
            ],
          },
          {
            h2: "Penoplast",
            blocks: [
              { type: "p", text: "Penoplast (ko‘pikli polistirol) — yengil, oq granulali plitalar. Fasad uchun zichroq va yonishni sekinlashtiruvchi qo‘shimchali markalari ishlatiladi." },
              {
                type: "list",
                items: [
                  "Arzon va yengil — o‘rnatish oson va tez.",
                  "Namni deyarli shimmaydi.",
                  "Yonuvchan material — yong‘in xavfsizligi talablariga e’tibor berish kerak.",
                  "Bug‘ni yomon o‘tkazadi, shuning uchun devorda namlik qolib ketmasligi uchun tizimni to‘g‘ri qurish kerak.",
                ],
              },
            ],
          },
          {
            h2: "Qaysi birini tanlash kerak?",
            blocks: [
              {
                type: "list",
                items: [
                  "Xususiy uy, byudjet cheklangan — ko‘pincha penoplast yetarli.",
                  "Ko‘p qavatli bino yoki yong‘in xavfsizligi muhim — tosh paxta.",
                  "G‘isht, gazoblok kabi «nafas oladigan» devorlar — tosh paxta namlikni yaxshiroq chiqaradi.",
                ],
              },
              {
                type: "p",
                text: "Qalinlik loyihaga va devor turiga bog‘liq. Xususiy uylarda ko‘pincha 50–100 mm plitalar ishlatiladi; aniq qalinlikni quruvchi yoki loyihachi bilan kelishing.",
              },
            ],
          },
          {
            h2: "Qanday dyubel kerak?",
            blocks: [
              {
                type: "p",
                text: "Ikkala material ham avval yelimga yopishtiriladi, keyin dyubel-zont bilan qo‘shimcha mahkamlanadi. Dyubel uzunligi = plita qalinligi + yelim qatlami (~10 mm) + devorga kirish (~50 mm).",
              },
              { type: "sizes" },
              {
                type: "p",
                text: "Tosh paxta og‘irroq bo‘lgani uchun unga metall mixli dyubel tavsiya etiladi — Woolstone dyubel-zontlari aynan metall mix bilan keladi. 1 m² ga 5–8 dona qo‘yiladi: past uylarda kamroq, baland binolarda va burchaklarda ko‘proq.",
              },
              { type: "links" },
            ],
          },
        ],
      },
      ru: {
        metaTitle: "Минвата или пенопласт: что лучше для утепления фасада?",
        metaDescription:
          "Сравнение минваты и пенопласта: пожарная безопасность, паропроницаемость, вес и цена. Что выбрать для вашего дома и какие нужны дюбели.",
        h1: "Минвата или пенопласт: что лучше для фасада?",
        lead:
          "Для утепления дома снаружи чаще всего используют два материала: каменную (базальтовую) вату и пенопласт. Оба хорошо держат тепло, но отличаются пожарной безопасностью, весом, ценой и монтажом. Ниже — короткое сравнение.",
        teaser: "Сравнение по пожарной безопасности, весу и цене и какие нужны дюбели.",
        sections: [
          {
            h2: "Минвата (каменная вата)",
            blocks: [
              { type: "p", text: "Каменная вата — волокнистый материал из базальта. Для фасада используют специальные плотные (жёсткие) плиты." },
              {
                type: "list",
                items: [
                  "Не горит и останавливает распространение огня. Поэтому для многоэтажных зданий чаще выбирают именно минвату.",
                  "Пропускает пар — влага из стены уходит наружу, стена «дышит».",
                  "Хорошо поглощает шум.",
                  "Тяжелее и дороже пенопласта. Работать с ней нужно в перчатках и маске.",
                ],
              },
            ],
          },
          {
            h2: "Пенопласт",
            blocks: [
              { type: "p", text: "Пенопласт (пенополистирол) — лёгкие белые плиты из гранул. Для фасада используют более плотные марки с добавками, замедляющими горение." },
              {
                type: "list",
                items: [
                  "Дешёвый и лёгкий — монтаж простой и быстрый.",
                  "Почти не впитывает влагу.",
                  "Горючий материал — нужно учитывать требования пожарной безопасности.",
                  "Плохо пропускает пар, поэтому систему нужно собрать правильно, чтобы влага не задерживалась в стене.",
                ],
              },
            ],
          },
          {
            h2: "Что выбрать?",
            blocks: [
              {
                type: "list",
                items: [
                  "Частный дом, ограниченный бюджет — обычно достаточно пенопласта.",
                  "Многоэтажное здание или важна пожарная безопасность — минвата.",
                  "Кирпич, газоблок и другие «дышащие» стены — минвата лучше выводит влагу.",
                ],
              },
              {
                type: "p",
                text: "Толщина зависит от проекта и типа стены. В частных домах чаще используют плиты 50–100 мм; точную толщину согласуйте со строителем или проектировщиком.",
              },
            ],
          },
          {
            h2: "Какие нужны дюбели?",
            blocks: [
              {
                type: "p",
                text: "Оба материала сначала приклеивают, а затем дополнительно крепят дюбелями-зонтиками. Длина дюбеля = толщина плиты + слой клея (~10 мм) + заглубление в стену (~50 мм).",
              },
              { type: "sizes" },
              {
                type: "p",
                text: "Минвата тяжелее, поэтому для неё рекомендуют дюбели с металлическим гвоздём — дюбели-зонтики Woolstone идут именно с металлическим гвоздём. На 1 м² ставят 5–8 штук: меньше на невысоких домах, больше на высоких зданиях и на углах.",
              },
              { type: "links" },
            ],
          },
        ],
      },
    },
  },
  {
    slug: "metall-yoki-plastik-mixli-dyubel",
    published: "2026-11-16",
    updated: "2026-11-16",
    text: {
      uz: {
        metaTitle: "Metall mixli yoki plastik mixli dyubel: qaysi birini tanlash kerak?",
        metaDescription:
          "Dyubel-zontning metall va plastik mixli turlari farqi: mustahkamlik, yong‘in xavfsizligi, «sovuq ko‘prik» va narx. Tosh paxta va penoplast uchun qaysi biri mos.",
        h1: "Metall mixli yoki plastik mixli dyubel: farqi nimada?",
        lead:
          "Dyubel-zont ikki qismdan iborat: qalpoqli plastik gilza va uning ichiga qoqiladigan mix. Mix metall yoki plastik bo‘lishi mumkin — va aynan shu narsa dyubel plitani qanchalik mahkam ushlashini belgilaydi.",
        teaser: "Mustahkamlik, yong‘in xavfsizligi va narx bo‘yicha farq — qaysi plita uchun qaysi biri.",
        sections: [
          {
            h2: "Dyubel qanday ishlaydi?",
            blocks: [
              {
                type: "p",
                text: "Plita orqali devorga teshik ochiladi, dyubel kiritiladi va mix qoqiladi. Mix dyubel uchini devor ichida kengaytiradi — dyubel qotadi, keng qalpog‘i esa plitani devorga bosib turadi. Mix qanchalik pishiq bo‘lsa, dyubel shuncha mahkam qotadi.",
              },
            ],
          },
          {
            h2: "Metall mixli dyubel",
            blocks: [
              {
                type: "list",
                items: [
                  "Mahkamroq ushlaydi: uni devordan sug‘urib olish uchun ko‘proq kuch kerak.",
                  "Og‘ir tosh paxta plitalari, baland binolar va shamol kuchli joylar uchun mos.",
                  "Yong‘in paytida plastik mix yumshab qolishi mumkin, metall mix esa ushlab turadi. Shuning uchun tosh paxtali fasadlarda odatda metall mixli dyubel ishlatiladi.",
                  "Plastik mixlisidan biroz qimmatroq.",
                ],
              },
            ],
          },
          {
            h2: "Plastik mixli dyubel",
            blocks: [
              {
                type: "list",
                items: [
                  "Arzonroq.",
                  "Issiqlikni deyarli o‘tkazmaydi — «sovuq ko‘prik» hosil qilmaydi.",
                  "Ushlash kuchi pastroq, shuning uchun asosan yengil penoplast va past binolar uchun ishlatiladi.",
                ],
              },
            ],
          },
          {
            h2: "Metall mix sovuq o‘tkazmaydimi?",
            blocks: [
              {
                type: "p",
                text: "Metall mix orqali ozgina issiqlik yo‘qolishi mumkin, lekin to‘g‘ri o‘rnatilganda bu ta’sir juda kichik: mix boshchasi dyubel qalpog‘i ichida qoladi, ustidan esa armatura to‘ri va shtukaturka qatlami suriladi.",
              },
            ],
          },
          {
            h2: "Xulosa",
            blocks: [
              {
                type: "list",
                items: [
                  "Tosh paxta, ko‘p qavatli bino, shamolli joy — metall mixli dyubel.",
                  "Yengil penoplast, past uy, byudjet cheklangan — plastik mixlisi ham yetadi, lekin metall mix bilan ishonchliroq.",
                ],
              },
              {
                type: "p",
                text: "Woolstone dyubel-zontlari metall mix bilan komplekt sotiladi: pachkada 500 dona dyubel va 500 dona mix. O‘lchamni izolyatsiya qalinligiga qarab tanlang:",
              },
              { type: "sizes" },
              { type: "links" },
            ],
          },
        ],
      },
      ru: {
        metaTitle: "Дюбель с металлическим или пластиковым гвоздём: что выбрать?",
        metaDescription:
          "Чем отличаются дюбели-зонтики с металлическим и пластиковым гвоздём: прочность, пожарная безопасность, «мостик холода» и цена. Что подходит для минваты и пенопласта.",
        h1: "Металлический или пластиковый гвоздь: в чём разница?",
        lead:
          "Дюбель-зонтик состоит из двух частей: пластиковой гильзы со шляпкой и гвоздя, который в неё забивают. Гвоздь бывает металлическим или пластиковым — и именно он определяет, насколько надёжно дюбель держит плиту.",
        teaser: "Разница по прочности, пожарной безопасности и цене — какой для какой плиты.",
        sections: [
          {
            h2: "Как работает дюбель?",
            blocks: [
              {
                type: "p",
                text: "Через плиту сверлят отверстие в стене, вставляют дюбель и забивают гвоздь. Гвоздь распирает конец дюбеля внутри стены — дюбель фиксируется, а широкая шляпка прижимает плиту к стене. Чем прочнее гвоздь, тем надёжнее фиксация.",
              },
            ],
          },
          {
            h2: "Дюбель с металлическим гвоздём",
            blocks: [
              {
                type: "list",
                items: [
                  "Держит надёжнее: чтобы вырвать его из стены, нужно больше усилий.",
                  "Подходит для тяжёлых плит минваты, высотных зданий и мест с сильным ветром.",
                  "При пожаре пластиковый гвоздь может размягчиться, а металлический продолжает держать. Поэтому на фасадах с минватой обычно используют дюбели с металлическим гвоздём.",
                  "Немного дороже пластикового.",
                ],
              },
            ],
          },
          {
            h2: "Дюбель с пластиковым гвоздём",
            blocks: [
              {
                type: "list",
                items: [
                  "Дешевле.",
                  "Почти не проводит тепло — не создаёт «мостик холода».",
                  "Держит слабее, поэтому его используют в основном для лёгкого пенопласта и невысоких зданий.",
                ],
              },
            ],
          },
          {
            h2: "Не пропускает ли металлический гвоздь холод?",
            blocks: [
              {
                type: "p",
                text: "Через металлический гвоздь может уходить немного тепла, но при правильном монтаже это влияние очень маленькое: головка гвоздя остаётся внутри шляпки дюбеля, а сверху наносят армирующую сетку и слой штукатурки.",
              },
            ],
          },
          {
            h2: "Вывод",
            blocks: [
              {
                type: "list",
                items: [
                  "Минвата, многоэтажное здание, ветреное место — дюбель с металлическим гвоздём.",
                  "Лёгкий пенопласт, невысокий дом, ограниченный бюджет — подойдёт и пластиковый, но с металлическим надёжнее.",
                ],
              },
              {
                type: "p",
                text: "Дюбели-зонтики Woolstone продаются в комплекте с металлическим гвоздём: в пачке 500 дюбелей и 500 гвоздей. Размер выбирайте по толщине утеплителя:",
              },
              { type: "sizes" },
              { type: "links" },
            ],
          },
        ],
      },
    },
  },
];

export const getArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
