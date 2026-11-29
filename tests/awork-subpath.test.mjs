import assert from "node:assert/strict";
import test from "node:test";
const origin = (process.env.AWORK_TEST_ORIGIN || "http://localhost:3000").replace(/\/$/, "");
async function get(path) { const r = await fetch(origin + path, {redirect:"follow"}); assert.equal(r.status,200,`${path}: ${r.status}`); return r; }
test("aWork homepage, canonical and navigation", async()=>{ const r=await get("/aWork"); const html=await r.text(); assert.match(html,/aWork/); assert.match(html,/https:\/\/www\.allmorrow\.com\/aWork/); assert.match(html,/href="\/aWork\/services/); assert.match(html,/\/aWork\/_next\//); });
test("aWork public assets and PWA scope", async()=>{ const manifest=await (await get("/aWork/manifest.webmanifest")).json(); assert.equal(manifest.name,"aWork"); assert.equal(manifest.scope,"/aWork/"); assert.equal(manifest.start_url,"/aWork/app-welcome"); for(const icon of manifest.icons) { const r=await get(icon.src); assert.match(r.headers.get("content-type")||"",/^image\//); } await get("/aWork/awork-logo.svg"); await get("/aWork/firebase-messaging-sw.js"); });
test("deep routes and SEO", async()=>{ for(const path of ["/aWork/services","/aWork/auth/sign-in","/aWork/artisan/dashboard","/aWork/admin","/aWork/sitemap.xml"]) await get(path); const sitemap=await(await get("/aWork/sitemap.xml")).text(); assert.match(sitemap,/https:\/\/www\.allmorrow\.com\/aWork\/services/); });
