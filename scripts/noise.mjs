// 가전 질문에 대한 AI 답에서 소음 이야기가 나오는지만 센다. 답 원문은 남기지 않는다.
import { writeFile, mkdir } from 'node:fs/promises';
const KEY = process.env.GENRANK_API_KEY, B = 'https://www.genrank.com/api/v2'; let calls = 0;
const get = async p => { for (let n = 0; n < 3; n++) { await new Promise(r => setTimeout(r, 6500)); calls++; const r = await fetch(B + p, { headers: { Authorization: `Bearer ${KEY}` } }); if (r.ok) return r.json(); if (r.status == 429 && n < 2) { await new Promise(z => setTimeout(z, Math.min(+(r.headers.get('retry-after') || 30), 70) * 1000)); continue; } console.log(p.split('?')[0], r.status); return null; } };
const CATS = (process.env.CATS || 'products-home-air,products-home-vacuums,products-home-appliances-major,products-home-appliances-small,products-home-coffee-machines').split(',');
const out = { week: '', cats: [], q: [] };
for (const c of CATS) {
  const r = await get(`/categories/${c}/questions?language=ko&limit=50`); if (!r) break;
  const qs = (r.questions || r.items || []).slice(0, 9); console.log(c, Object.keys(r).join(), qs.length);
  out.cats.push({ id: c, name: r.category?.name_ko });
  for (const q of qs) {
    const a = await get(`/questions/${q.slug}/results?language=ko`); if (!a) continue; out.week = a.week_start;
    const ok = a.responses.filter(x => x.status == 'ok' && x.response_text), T = ok.map(x => x.response_text), near = {};
    for (const x of ok) for (const s of x.response_text.split(/\n+/)) if (/소음|조용|정숙|데시벨|\bdB/i.test(s)) for (const e of x.entities) if (s.includes(e.name)) (near[e.slug] ??= { name: e.name, n: 0, db: [] }).n++, near[e.slug].db.push(...[...s.matchAll(/(\d{2}(?:\.\d)?)\s*(?:dB|데시벨)/gi)].map(m => +m[1]));
    out.q.push({ cat: c, slug: q.slug, text: a.question.text, answers: ok.length, noise: T.filter(t => /소음|조용|정숙|데시벨|\bdB/i.test(t)).length, quiet: T.filter(t => /조용|정숙|저소음/.test(t)).length, db: T.filter(t => /\d\s*(dB|데시벨)/i.test(t)).length, nums: T.flatMap(t => [...t.matchAll(/(\d{2}(?:\.\d)?)\s*(?:dB|데시벨)/gi)].map(m => +m[1])), near: Object.entries(near).map(([slug, v]) => ({ slug, ...v })) });
  }
}
await mkdir('data', { recursive: true }); await writeFile('data/noise.json', JSON.stringify(out)); console.log('요청', calls, '질문', out.q.length);
