import type { Lang } from "./types";

const uz = {
  title: "Mening buyurtmalarim",
  text: "Bu yerda shu telefon yoki kompyuterdan bergan buyurtmalaringiz, ularning sanasi va holati ko‘rinadi.",
  empty: "Hozircha buyurtma yo‘q",
  emptyText: "Buyurtma bersangiz, u shu yerda paydo bo‘ladi.",
  toCatalog: "Katalogga o‘tish",
  open: "Batafsil",
  order: "Buyurtma №{n}",
  findTitle: "Boshqa qurilmadan bergan buyurtmani topish",
  findText: "Buyurtma raqami va telefon raqamingizni kiriting.",
  number: "Buyurtma raqami",
  phone: "Telefon raqami",
  find: "Topish",
  notFound: "Bunday buyurtma topilmadi. Raqam va telefonni tekshiring.",
  error: "Xatolik. Birozdan so‘ng urinib ko‘ring.",
  loading: "Yuklanmoqda...",
  status: { new: "Qabul qilindi", confirmed: "Tasdiqlandi", shipping: "Tayyor — olib keting", done: "Topshirildi", cancelled: "Bekor qilindi" } as Record<string, string>,
  pay: { unpaid: "To‘lanmagan", pending: "To‘lov kutilmoqda", review: "Chek tekshirilmoqda", paid: "To‘langan", cancelled: "To‘lov qaytarilgan" } as Record<string, string>,
  payPickup: "To‘lov omborda (Click)",
  bot: "Telegram botda ham “Buyurtmalarim” tugmasi bor.",
};

const ru: typeof uz = {
  title: "Мои заказы",
  text: "Здесь видны заказы, оформленные с этого телефона или компьютера, их дата и статус.",
  empty: "Заказов пока нет",
  emptyText: "Когда вы оформите заказ, он появится здесь.",
  toCatalog: "Перейти в каталог",
  open: "Подробнее",
  order: "Заказ №{n}",
  findTitle: "Найти заказ, оформленный с другого устройства",
  findText: "Введите номер заказа и ваш телефон.",
  number: "Номер заказа",
  phone: "Телефон",
  find: "Найти",
  notFound: "Заказ не найден. Проверьте номер и телефон.",
  error: "Ошибка. Попробуйте чуть позже.",
  loading: "Загрузка...",
  status: { new: "Принят", confirmed: "Подтверждён", shipping: "Готов — забирайте", done: "Выдан", cancelled: "Отменён" },
  pay: { unpaid: "Не оплачен", pending: "Ожидает оплаты", review: "Чек проверяется", paid: "Оплачен", cancelled: "Оплата возвращена" },
  payPickup: "Оплата на складе (Click)",
  bot: "В Telegram-боте тоже есть кнопка «Мои заказы».",
};

export function od(lang: Lang) {
  return lang === "uz" ? uz : ru;
}
