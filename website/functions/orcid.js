// ORCID sign-in and expert reviews for openlucid.nl, served under /api/ by a Hosting rewrite.
//
//   GET /api/orcid/start?return=/review/?item=...   -> redirect to ORCID's sign-in page
//   GET /api/orcid/callback?code=...&state=...      -> exchange the code, mint a Firebase custom token
//                                                      (uid "orcid:<iD>", claims orcid + orcidName),
//                                                      redirect back with #orcidToken=...
//   GET /api/verified?item=dream-market:stall-mild  -> approved expert reviews of one item (public)
//
// The name and iD come from ORCID's token response, never from what the person types.
// Secret: ORCID_CLIENT_SECRET (firebase functions:secrets:set ORCID_CLIENT_SECRET)

const crypto = require("node:crypto");
const admin = require("firebase-admin");

const CLIENT_ID = "APP-ONSFZXOAFV2M528U";
const ORCID = "https://orcid.org";
const HOSTS = ["openlucid.nl", "openlucid.web.app"];
const STATE_TTL_MS = 15 * 60 * 1000;
const ITEM_RE = /^[a-z0-9-]{1,40}:[a-z0-9-]{1,80}$/;

function db() { if (!admin.apps.length) admin.initializeApp(); return admin.firestore(); }

// Only paths on our own site, so the redirect can't be used to send people elsewhere.
function safeReturn(r) {
  return typeof r === "string" && r.startsWith("/") && !r.startsWith("//") && !r.includes("\\") && r.length <= 300 ? r : "/review/";
}
function hostOf(req) {
  const h = String(req.get("x-forwarded-host") || req.get("host") || "").split(",")[0].trim().toLowerCase();
  return HOSTS.includes(h) ? h : "openlucid.nl";
}
const callbackUrl = (host) => `https://${host}/api/orcid/callback`;

async function start(req, res) {
  const host = hostOf(req);
  const state = crypto.randomBytes(24).toString("hex");
  await db().collection("oauthStates").doc(state).set({ ret: safeReturn(req.query.return), host, createdAt: Date.now() });
  const url = new URL(`${ORCID}/oauth/authorize`);
  url.search = new URLSearchParams({ client_id: CLIENT_ID, response_type: "code", scope: "/authenticate", redirect_uri: callbackUrl(host), state }).toString();
  res.set("Cache-Control", "no-store").redirect(302, url.toString());
}

async function callback(req, res, secret, logger) {
  const { code, state, error } = req.query;
  let ret = "/review/", host = hostOf(req);
  const back = (frag) => res.set("Cache-Control", "no-store").redirect(302, `https://${host}${ret}#${frag}`);
  if (typeof state !== "string" || !/^[0-9a-f]{48}$/.test(state)) return back("orcidError=state");
  const ref = db().collection("oauthStates").doc(state);
  const snap = await ref.get();
  if (!snap.exists) return back("orcidError=state");
  const st = snap.data(); await ref.delete();
  ret = st.ret; host = st.host || host;
  if (Date.now() - st.createdAt > STATE_TTL_MS) return back("orcidError=expired");
  if (error || typeof code !== "string") return back("orcidError=" + encodeURIComponent(String(error || "cancelled")));

  const tokenRes = await fetch(`${ORCID}/oauth/token`, {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: secret, grant_type: "authorization_code", code, redirect_uri: callbackUrl(host) }).toString(),
  });
  if (!tokenRes.ok) { logger.error("ORCID token exchange failed", { status: tokenRes.status, body: (await tokenRes.text()).slice(0, 300) }); return back("orcidError=exchange"); }
  const t = await tokenRes.json();
  const orcid = String(t.orcid || "");
  if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(orcid)) return back("orcidError=orcid");
  const orcidName = String(t.name || "").trim().slice(0, 120) || orcid;
  let token;
  try { if (!admin.apps.length) admin.initializeApp(); token = await admin.auth().createCustomToken("orcid:" + orcid, { orcid, orcidName }); }
  catch (e) { logger.error("createCustomToken failed", { code: e.code || e.errorInfo?.code, message: String(e.message || e).slice(0, 500) }); return back("orcidError=token"); }
  logger.info("ORCID sign-in", { orcid });
  return back("orcidToken=" + encodeURIComponent(token));
}

async function verified(req, res) {
  const item = String(req.query.item || "");
  if (!ITEM_RE.test(item)) return res.status(400).json({ error: "item" });
  const qs = await db().collection("reviews").doc("item:" + item).collection("expertReviews").where("status", "==", "approved").get();
  const reviews = qs.docs.map((d) => {
    const r = d.data();
    const counts = { correct: 0, change: 0, cantjudge: 0 };
    Object.values(r.verdicts || {}).forEach((v) => { if (v && counts[v.v] !== undefined) counts[v.v]++; });
    return { name: r.showName ? r.orcidName : null, orcid: r.showName ? r.orcid : null, date: r.approvedAt ? r.approvedAt.toDate().toISOString().slice(0, 10) : null, counts };
  });
  // One label for the whole item: a change request wins; otherwise "verified" needs at least one
  // sentence marked correct. Reviews that only say "can't judge" don't change the label.
  const change = reviews.filter((r) => r.counts.change > 0);
  const ok = reviews.filter((r) => r.counts.correct > 0 && r.counts.change === 0);
  const named = ok.find((r) => r.name);
  const label = change.length ? { state: "change", text: "An expert asked for a change" }
    : ok.length ? { state: "verified", text: (named ? "Reviewed by " + named.name + (named.date ? ", " + named.date : "") : "Reviewed by an expert") + (ok.length > 1 ? " (+" + (ok.length - 1) + " more)" : "") }
    : { state: "none", text: "Not yet verified" };
  res.set("Cache-Control", "public, max-age=300").json({ item, label, reviews });
}

module.exports = { start, callback, verified, safeReturn };
