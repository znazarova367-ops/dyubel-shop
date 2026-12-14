import type { L10n } from "./types";

/** Woolstone TV — reklama va ombordan videolar (public/videos/) */
export type Video = { id: string; src: string; poster: string; title: L10n; tag: L10n };

export const VIDEOS: Video[] = [
  { id: "ws-7", src: "/videos/ws-7.mp4", poster: "/videos/ws-7.jpg", title: { uz: "Omborimiz to‘la — buyurtma bering", ru: "Склад полон — заказывайте" }, tag: { uz: "Ombor", ru: "Склад" } },
  { id: "ws-1", src: "/videos/ws-1.mp4", poster: "/videos/ws-1.jpg", title: { uz: "8×135 — donasi 890 so‘mdan", ru: "8×135 — от 890 сум за штуку" }, tag: { uz: "Narx", ru: "Цена" } },
  { id: "ws-2", src: "/videos/ws-2.mp4", poster: "/videos/ws-2.jpg", title: { uz: "Ombordan: hammasi tayyor", ru: "Со склада: всё в наличии" }, tag: { uz: "Ombor", ru: "Склад" } },
  { id: "ws-3", src: "/videos/ws-3.mp4", poster: "/videos/ws-3.jpg", title: { uz: "Dyubel kerakmi?", ru: "Нужны дюбели?" }, tag: { uz: "Reklama", ru: "Реклама" } },
  { id: "ws-4", src: "/videos/ws-4.mp4", poster: "/videos/ws-4.jpg", title: { uz: "Woolstone bilan tanishing", ru: "Знакомьтесь — Woolstone" }, tag: { uz: "Biz haqimizda", ru: "О нас" } },
  { id: "ws-5", src: "/videos/ws-5.mp4", poster: "/videos/ws-5.jpg", title: { uz: "Pachka: 500 dona + mix", ru: "Пачка: 500 шт + гвозди" }, tag: { uz: "Mahsulot", ru: "Товар" } },
  { id: "ws-6", src: "/videos/ws-6.mp4", poster: "/videos/ws-6.jpg", title: { uz: "Sizga 890 so‘mdan", ru: "Для вас — от 890 сум" }, tag: { uz: "Narx", ru: "Цена" } },
];
