// Çerezsiz sayaç kayıtlarını site paneline veren gizli adres — 2026-11-08.
// /_say-ozet?k=<anahtar>&gun=60 → son N günün anahtar listesi (JSON). Anahtar yanlışsa normal sayfa (404).
// Anahtar Netlify ortam değişkeni SAYAC_ANAHTAR; site-paneli/ayarlar.json "sayac.anahtar" ile aynı olmalı.
import { getStore } from "https://esm.sh/@netlify/blobs@8.1.0";

const ANAHTAR = Netlify.env.get("SAYAC_ANAHTAR");

export default async (request, context) => {
  const u = new URL(request.url);
  if (!ANAHTAR || u.searchParams.get("k") !== ANAHTAR) return context.next();
  const gun = Math.min(400, Math.max(1, parseInt(u.searchParams.get("gun") || "60", 10) || 60));
  const sinir = new Date(Date.now() - gun * 864e5).toISOString().slice(0, 10);
  let anahtarlar = [], hata = null;
  try {
    const store = getStore("sayac");
    const { blobs } = await store.list();
    const hepsi = blobs.map((b) => b.key);
    anahtarlar = hepsi.filter((k) => k.slice(0, 10) >= sinir);
    // 400 günden eski kayıtları temizle, her çağrıda en çok 200 tane
    const cokEski = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
    const sil = hepsi.filter((k) => k.slice(0, 10) < cokEski).slice(0, 200);
    if (sil.length && context.waitUntil) context.waitUntil(Promise.all(sil.map((k) => store.delete(k).catch(() => {}))));
  } catch (e) {
    hata = String(e).slice(0, 200);
  }
  return new Response(JSON.stringify({ anahtarlar, hata }), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
};

export const config = { path: "/_say-ozet" };
