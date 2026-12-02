// Çerezsiz ziyaret sayacı — 2026-11-08. Sayfadaki <!--SAYAC--> kodu (../../sayac.py) buraya POST /_say?t=&y=&k= atar.
// Kaydedilen: zaman, olay türü (s sayfa / w WhatsApp / t telefon), sayfa yolu, kaynak, cihaz (m telefon / d bilgisayar).
// IP ve tarayıcı bilgisi KAYDEDİLMEZ. Botlar, başka siteden gelen istekler ve hatalı istekler sessizce atlanır.
import { getStore } from "https://esm.sh/@netlify/blobs@8.1.0";

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|externalhit|curl|wget|python|java\/|go-http|scrapy|phantom|selenium|puppeteer|playwright/i;
const TUR = new Set(["s", "w", "t"]);

export default async (request, context) => {
  const bos = new Response(null, { status: 204, headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } });
  if (request.method !== "POST") return bos;
  try {
    const ua = request.headers.get("user-agent") || "";
    const nereden = request.headers.get("origin") || request.headers.get("referer") || "";
    if (!ua || BOT.test(ua) || !/^https:\/\/(www\.)?digitalbuyu\.com(\/|$)/.test(nereden)) return bos;
    const u = new URL(request.url);
    const t = u.searchParams.get("t");
    if (!TUR.has(t)) return bos;
    const yol = (u.searchParams.get("y") || "/").replace(/[|\s]/g, "").slice(0, 120) || "/";
    const k = (u.searchParams.get("k") || "").replace(/[|\r\n]/g, "").slice(0, 30) || "Direkt";
    const cihaz = /Mobi|Android|iPhone|iPad/i.test(ua) ? "m" : "d";
    const z = new Date().toISOString();
    const anahtar = `${z.slice(0, 10)}/${z}|${t}|${encodeURIComponent(yol)}|${encodeURIComponent(k)}|${cihaz}|${Math.random().toString(36).slice(2, 8)}`;
    const is = getStore("sayac").set(anahtar, "1").catch(() => {});
    if (context.waitUntil) context.waitUntil(is); else await is;
  } catch (_) {}
  return bos;
};

export const config = { path: "/_say" };
