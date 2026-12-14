import type { Lang } from "./types";

/** Ommaviy oferta matni (Payme/Click talab qiladi). Yurist bilan tekshirib chiqish tavsiya etiladi. */
export const OFERTA: Record<Lang, { title: string; updated: string; sections: { h: string; p: string[] }[]; req: string }> = {
  uz: {
    title: "Ommaviy oferta",
    updated: "Tahrir sanasi: 29.10.2026",
    req: "Sotuvchi rekvizitlari",
    sections: [
      {
        h: "1. Umumiy qoidalar",
        p: [
          "Ushbu hujjat OOO «Wool Stone» (keyingi o‘rinlarda — Sotuvchi) tomonidan woolstone sayti orqali mahsulot sotish shartlarini belgilovchi ommaviy ofertadir.",
          "Saytda buyurtma rasmiylashtirgan yoki to‘lovni amalga oshirgan shaxs (keyingi o‘rinlarda — Xaridor) ushbu shartlarni to‘liq qabul qilgan hisoblanadi.",
        ],
      },
      {
        h: "2. Mahsulot va narx",
        p: [
          "Sotuvchi issiqlik izolyatsiyasi uchun dyubel-zontlarni (metall mix bilan komplekt) sotadi. Mahsulot faqat pachkada sotiladi, 1 pachka — 500 dona.",
          "Narxlar saytda so‘mda ko‘rsatilgan. Buyurtma summasi rasmiylashtirish paytidagi narx bo‘yicha belgilanadi.",
        ],
      },
      {
        h: "3. Buyurtma",
        p: [
          "Xaridor saytda yoki Telegram bot orqali mahsulotni tanlaydi, ismi, telefon raqami va avtomobil raqamini kiritadi.",
          "Menejer buyurtmani telefon yoki Telegram orqali tasdiqlaydi. Mahsulot omborda bo‘lmasa, Sotuvchi Xaridorga xabar beradi va to‘lov qaytariladi.",
        ],
      },
      {
        h: "4. To‘lov",
        p: [
          "To‘lov usullari: Click orqali onlayn to‘lov, bank orqali pul o‘tkazish (perechisleniye). Naqd pul va plastik karta qabul qilinmaydi.",
          "Click orqali buyurtma berishda darhol yoki mahsulotni olib ketishda — omborda, Xaridorning o‘z telefonidan to‘lash mumkin. Mahsulot to‘lov Sotuvchiga tushgandan keyin topshiriladi.",
          "Onlayn to‘lov Click to‘lov tizimi orqali amalga oshiriladi. Sotuvchi karta ma’lumotlarini saqlamaydi va ularga kira olmaydi.",
          "Pul o‘tkazishda to‘lov maqsadida buyurtma raqami ko‘rsatiladi. Pul Sotuvchi hisobiga tushgach, to‘lov qabul qilingan hisoblanadi.",
        ],
      },
      {
        h: "5. Topshirish",
        p: [
          "Yetkazib berish xizmati yo‘q. Mahsulot Sotuvchi omboridan olib ketiladi: Toshkent sh., Yakkasaroy tumani, Bobur ko‘chasi, 72-74B.",
          "Ish vaqti: dushanbadan jumagacha, 09:00–17:00. Buyurtma tayyor bo‘lganda Xaridorga xabar beriladi.",
          "Topshirishda Xaridor mahsulot soni va holatini tekshiradi.",
        ],
      },
      {
        h: "6. Qaytarish va to‘lovni qaytarish",
        p: [
          "Mahsulotni qaytarish va almashtirish O‘zbekiston Respublikasining «Iste’molchilarning huquqlarini himoya qilish to‘g‘risida»gi qonuniga muvofiq amalga oshiriladi.",
          "Sifatli mahsulot ishlatilmagan, qadog‘i va tovar ko‘rinishi saqlangan holda qaytarilishi mumkin. Onlayn to‘lov qaytarilganda pul to‘lov qilingan kartaga qaytariladi.",
          "Buyurtma bekor qilinsa, to‘langan summa 10 ish kuni ichida qaytariladi.",
        ],
      },
      {
        h: "7. Shaxsiy ma’lumotlar",
        p: [
          "Xaridor kiritgan ism, telefon va avtomobil raqami faqat buyurtmani bajarish va Xaridor bilan bog‘lanish uchun ishlatiladi hamda uchinchi shaxslarga berilmaydi (qonunda nazarda tutilgan hollar bundan mustasno).",
          "Saytni qulayroq qilish uchun Yandex Metrika va Microsoft Clarity xizmatlari orqali tashriflar statistikasi va sahifadagi harakatlar (bosishlar, sahifani aylantirish) anonim tarzda yig‘iladi. Ism, telefon, avtomobil raqami va buyurtma ma’lumotlari bunda yozib olinmaydi.",
        ],
      },
      {
        h: "8. Boshqa shartlar",
        p: [
          "Nizolar muzokaralar yo‘li bilan, kelishilmasa — O‘zbekiston Respublikasi qonunchiligiga muvofiq hal qilinadi.",
          "Sotuvchi ushbu ofertani o‘zgartirish huquqiga ega. Yangi tahrir saytga joylangan kundan kuchga kiradi.",
        ],
      },
    ],
  },
  ru: {
    title: "Публичная оферта",
    updated: "Редакция от 29.10.2026",
    req: "Реквизиты продавца",
    sections: [
      {
        h: "1. Общие положения",
        p: [
          "Настоящий документ — публичная оферта ООО «Wool Stone» (далее — Продавец), определяющая условия продажи товаров через сайт woolstone.",
          "Лицо, оформившее заказ на сайте или оплатившее его (далее — Покупатель), полностью принимает эти условия.",
        ],
      },
      {
        h: "2. Товар и цена",
        p: [
          "Продавец продаёт дюбели-зонтики для теплоизоляции (в комплекте с металлическим гвоздём). Товар продаётся только упаковками, 1 упаковка — 500 шт.",
          "Цены указаны на сайте в сумах. Сумма заказа определяется по цене на момент оформления.",
        ],
      },
      {
        h: "3. Заказ",
        p: [
          "Покупатель выбирает товар на сайте или в Telegram-боте и указывает имя, телефон и номер автомобиля.",
          "Менеджер подтверждает заказ по телефону или в Telegram. Если товара нет в наличии, Продавец сообщает Покупателю и возвращает оплату.",
        ],
      },
      {
        h: "4. Оплата",
        p: [
          "Способы оплаты: онлайн-оплата через Click, банковский перевод (перечисление). Наличные и пластиковые карты не принимаются.",
          "Через Click можно оплатить сразу при оформлении заказа или при получении — на складе, со своего телефона. Товар выдаётся после поступления оплаты Продавцу.",
          "Онлайн-оплата проводится через платёжную систему Click. Продавец не хранит данные карт и не имеет к ним доступа.",
          "При переводе в назначении платежа указывается номер заказа. Оплата считается принятой после поступления денег на счёт Продавца.",
        ],
      },
      {
        h: "5. Получение",
        p: [
          "Доставки нет. Товар забирается со склада Продавца: г. Ташкент, Яккасарайский р-н, ул. Бабура, 72-74Б.",
          "Время работы: понедельник–пятница, 09:00–17:00. Когда заказ готов, Покупатель получает уведомление.",
          "При получении Покупатель проверяет количество и состояние товара.",
        ],
      },
      {
        h: "6. Возврат товара и денег",
        p: [
          "Возврат и обмен товара осуществляются в соответствии с Законом Республики Узбекистан «О защите прав потребителей».",
          "Товар надлежащего качества можно вернуть, если он не использовался и сохранены упаковка и товарный вид. При возврате онлайн-оплаты деньги возвращаются на карту, с которой была оплата.",
          "При отмене заказа оплаченная сумма возвращается в течение 10 рабочих дней.",
        ],
      },
      {
        h: "7. Персональные данные",
        p: [
          "Имя, телефон и номер автомобиля Покупателя используются только для выполнения заказа и связи с Покупателем и не передаются третьим лицам, кроме случаев, предусмотренных законом.",
          "Чтобы сделать сайт удобнее, через сервисы Яндекс Метрика и Microsoft Clarity анонимно собирается статистика посещений и действий на странице (клики, прокрутка). Имя, телефон, номер автомобиля и данные заказа при этом не записываются.",
        ],
      },
      {
        h: "8. Прочие условия",
        p: [
          "Споры решаются путём переговоров, а при недостижении согласия — в соответствии с законодательством Республики Узбекистан.",
          "Продавец вправе изменять оферту. Новая редакция вступает в силу с момента публикации на сайте.",
        ],
      },
    ],
  },
};
