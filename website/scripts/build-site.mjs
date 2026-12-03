#!/usr/bin/env node
// Builds the website with real verification labels.
//
//   1. hugo          writes public/review-pages.json: every labelled page, its Markdown and its text
//   2. this script   reads each page's review from Firestore (public data: reviews/, see
//                    firestore.rules) and computes its label with assets/js/verification.js, the same
//                    logic as the console, against the text being built now
//   3. hugo again    renders the labels from data/verification.json into the HTML
//
// So a page only shows green when a review covers exactly the text that goes live. If Firestore can't
// be read, the build fails rather than publish labels it couldn't check.
//
// Run from website/:  node scripts/build-site.mjs   (firebase deploy runs it first, see firebase.json)

import { execFileSync } from "node:child_process";
import dns from "node:dns";

// On some networks Node tries IPv6 first and the Firestore request times out ("Connect Timeout Error,
// firestore.googleapis.com:443"), which fails the whole deploy. Prefer IPv4.
dns.setDefaultResultOrder("ipv4first");
import { readFileSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as V from "../assets/js/verification.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataFile = join(root, "data", "verification.json");
const PROJECT = "openlucid";
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8383 reads from the local emulator instead (for testing).
const EMULATOR = process.env.FIRESTORE_EMULATOR_HOST;
const BASE = `${EMULATOR ? `http://${EMULATOR}` : "https://firestore.googleapis.com"}/v1/projects/${PROJECT}/databases/(default)/documents`;

const hugo = () => execFileSync("hugo", ["--minify"], { cwd: root, stdio: "inherit", shell: process.platform === "win32" });

// ---- Firestore REST (no login: only data the rules make public) ----

function value(v) {
  if (v == null) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("nullValue" in v) return null;
  if ("mapValue" in v) return fields(v.mapValue.fields);
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(value);
  return null;
}
const fields = (f = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, value(v)]));
const toDoc = (d) => ({ id: d.name.split("/").pop(), ...fields(d.fields) });
const url = (segments) => `${BASE}/${segments.map(encodeURIComponent).join("/")}`;

async function request(u) {
  const res = await fetch(u);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore ${res.status} for ${u}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

async function getDoc(...segments) {
  const j = await request(url(segments));
  return j ? toDoc(j) : null;
}

async function listDocs(...segments) {
  const out = [];
  let token = "";
  do {
    const j = await request(`${url(segments)}?pageSize=300${token ? `&pageToken=${encodeURIComponent(token)}` : ""}`);
    if (!j) break;
    out.push(...(j.documents || []).map(toDoc));
    token = j.nextPageToken || "";
  } while (token);
  return out;
}

async function labelFor(page) {
  const review = await getDoc("reviews", page.id);
  if (!review) return null;
  const [claims, humanReviews] = await Promise.all([listDocs("reviews", page.id, "claims"), listDocs("reviews", page.id, "humanReviews")]);
  const checks = Object.fromEntries(await Promise.all(claims.map(async (c) => [c.id, await listDocs("reviews", page.id, "claims", c.id, "checks")])));
  return V.pageLabel({ review, claims, checks, humanReviews, currentHash: await V.contentHash(page.body), plainText: page.plain });
}

// ---- Build ----

// Never let labels from an earlier build into this one.
rmSync(dataFile, { force: true });
hugo();

const { pages } = JSON.parse(readFileSync(join(root, "public", "review-pages.json"), "utf8"));
const labels = {};
for (const page of pages) {
  const label = await labelFor(page);
  if (label) labels[page.id] = label;
}

mkdirSync(dirname(dataFile), { recursive: true });
writeFileSync(dataFile, JSON.stringify({ generatedAt: new Date().toISOString(), pages: labels }, null, 2) + "\n");

const counts = Object.values(labels).reduce((m, l) => ((m[l.status] = (m[l.status] || 0) + 1), m), {});
console.log(`\nVerification: ${pages.length} labelled pages, ${Object.keys(labels).length} with a review`, counts);
for (const [id, l] of Object.entries(labels)) {
  console.log(`  ${id}: ${V.STATUS_LABELS[l.status]}${l.storedStatus !== l.status ? ` (set to ${V.STATUS_LABELS[l.storedStatus] || l.storedStatus}, capped)` : ""}, ${l.supported}/${l.claims} claims supported`);
}

hugo();
