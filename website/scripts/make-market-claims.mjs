// Writes static/games/dream-market/claims.json from the STALLS data inside the game, so the review page
// (/review/) shows exactly the sentences the game shows. Run after changing a stall:
//   node scripts/make-market-claims.mjs
import fs from "node:fs";
const html = fs.readFileSync("static/games/dream-market/index.html", "utf8");
const a = html.indexOf("const D=(c,u)=>"), b = html.indexOf("const NAME=", a);
const STALLS = new Function(html.slice(a, b) + "; return STALLS;")();
const NAME = { G: "Supported in several studies", Y: "Promising, needs more studies", R: "Not yet confirmed" };
const slug = (n) => "stall-" + n.toLowerCase().replace(/['’]s(?![a-z])/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const out = STALLS.map((s) => {
  const groups = new Set(s.books.map((x) => x[0])).size, yes = s.books.filter((x) => x[2] === 0).length,
        no = s.books.filter((x) => x[2] === 1).length, un = s.books.filter((x) => x[2] === 2).length, thin = s.books.filter((x) => !x[1]).length;
  return {
    item: "dream-market:" + slug(s.n), title: s.n, what: s.what, game: "/games/dream-market/#" + slug(s.n),
    source: { citation: "Stumbrys, Erlacher, Schädlich & Schredl (2012), Consciousness and Cognition 21: 1456-1475, " + s.p, doi: "10.1016/j.concog.2012.07.003" },
    claims: [
      { id: "books", label: "The studies on the counter", text: `${s.books.length} stud${s.books.length > 1 ? "ies" : "y"} from ${groups} research group${groups > 1 ? "s" : ""}: ${yes} found an effect, ${no} found no effect${un ? `, ${un} unclear` : ""}${thin ? `; ${thin} small or weakly reported` : ""}${s.tag ? "; the group that ran them developed the device" : ""}.` },
      { id: "rating", label: "The rating", text: `${NAME[s.c]}. ${s.why}` },
      { id: "tried", label: "What they tried", text: s.tried },
      { id: "found", label: "What they found", text: s.found },
      { id: "unknown", label: "What we still don't know", text: s.unknown },
    ],
    originals: s.orig.map((d) => ({ citation: d.c, doi: d.u || null })),
    since: s.since.map((d) => ({ citation: d.c, doi: d.u || null })),
  };
});
fs.writeFileSync("static/games/dream-market/claims.json", JSON.stringify({ game: "The Dream Market", generated: new Date().toISOString().slice(0, 10), items: out }, null, 1));
console.log("claims for", out.length, "stalls");
