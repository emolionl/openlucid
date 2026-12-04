/* OpenLucid games menu: one "All games" button on every game page, with a panel listing all games.
   Include with: <script src="/games/games-nav.js" defer></script>
   Optional: data-pos="top-center" (default) | "top-left" | "bottom-left" on the script tag. */
(function () {
  "use strict";
  var GAMES = [
    { url: "/games/is-this-a-dream/", name: "Is This a Dream?", line: "Check reality like a lucid dreamer", img: "/games/is-this-a-dream-preview.jpg" },
    { url: "/games/dream-market/", name: "The Dream Market", line: "How strong is the evidence for each trick?", img: "/games/dream-market-preview.jpg" },
    { url: "/games/gear-lab/", name: "Sleep Gear Lab", line: "Your first night with a sleep EEG device", img: "/games/gear-lab-preview.jpg" },
    { url: "/games/the-last-night/", name: "The Last Night", line: "One night in a sleep lab, five acts", img: "/games/the-last-night-preview.jpg" },
    { url: "/games/brain-atlas/", name: "Brain Atlas", line: "Drive across a 3D brain", img: "/games/brain-atlas-preview.gif" }
  ];
  var me = document.currentScript;
  var pos = (me && me.getAttribute("data-pos")) || "top-center";
  var here = location.pathname.replace(/index\.html$/, "");

  var css =
    ".olg-btn{position:fixed;z-index:9999;display:flex;align-items:center;gap:8px;font:600 14px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;" +
    "color:#f2f3fa;background:rgba(12,17,36,.78);border:1px solid rgba(140,152,255,.45);border-radius:999px;padding:8px 14px 8px 8px;cursor:pointer;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 6px 20px rgba(0,0,0,.35)}" +
    ".olg-btn:hover{border-color:#8c98ff}.olg-btn:focus-visible{outline:3px solid #f0c468;outline-offset:2px}" +
    ".olg-back{padding:8px 14px;text-decoration:none}.olg-top-left.olg-back{left:max(14px,env(safe-area-inset-left,0px))}.olg-top-left:not(.olg-back){left:calc(max(14px,env(safe-area-inset-left,0px)) + 104px)}" +
    ".olg-top-center.olg-back{transform:translateX(calc(-50% - 120px))}.olg-top-center:not(.olg-back){transform:translateX(calc(-50% + 20px))}" +
    ".olg-btn img{width:22px;height:22px}.olg-btn .olg-c{color:#8c98ff;font-size:12px}" +
    ".olg-top-center{top:calc(env(safe-area-inset-top,0px) + 12px);left:50%;transform:translateX(-50%)}" +
    ".olg-top-left{top:calc(env(safe-area-inset-top,0px) + 12px);left:max(14px,env(safe-area-inset-left,0px))}" +
    ".olg-bottom-left{bottom:calc(env(safe-area-inset-bottom,0px) + 14px);left:max(14px,env(safe-area-inset-left,0px))}" +
    ".olg-panel{position:fixed;z-index:10000;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translateX(-50%);width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 80px);overflow:auto;" +
    "background:rgba(19,26,53,.97);border:1px solid rgba(140,152,255,.3);border-radius:20px;padding:14px;box-shadow:0 20px 60px rgba(0,0,0,.5);font:15px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#f2f3fa}" +
    ".olg-panel[hidden]{display:none}" +
    ".olg-h{display:flex;justify-content:space-between;align-items:center;margin:2px 4px 10px}.olg-h b{font-size:16px}.olg-h a{color:#8c98ff;font-size:14px;text-decoration:none}.olg-h a:hover{text-decoration:underline}" +
    ".olg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}" +
    ".olg-card{display:block;text-decoration:none;color:#f2f3fa;border:1px solid rgba(140,152,255,.22);border-radius:14px;overflow:hidden;background:#0f1530}" +
    ".olg-card:hover,.olg-card:focus-visible{border-color:#8c98ff;outline:none}" +
    ".olg-card img{display:block;width:100%;aspect-ratio:16/8;object-fit:cover;background:#0a0e1f}" +
    ".olg-card span{display:block;padding:8px 10px 10px}.olg-card b{display:block;font-size:14px}.olg-card i{font-style:normal;color:#a4a9c8;font-size:12.5px}" +
    ".olg-card.here{border-color:#f0c468}.olg-card.here b::after{content:' \\00b7 you are here';color:#f0c468;font-weight:500;font-size:12px}" +
    "@media (max-width:640px){.olg-top-center{top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);left:auto;right:max(14px,env(safe-area-inset-right,0px));transform:none;padding:8px 10px 8px 8px}.olg-top-center .olg-t{display:none}.olg-top-center.olg-back{right:calc(max(14px,env(safe-area-inset-right,0px)) + 66px);transform:none}}" +
    "@media (max-width:420px){.olg-grid{grid-template-columns:minmax(0,1fr)}.olg-card img{aspect-ratio:16/6}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "olg-btn olg-" + pos;
  btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "olg-panel");
  btn.innerHTML = '<img src="/logo-mark-96.png" alt=""><span class="olg-t">All games</span> <span class="olg-c">▾</span>'; btn.setAttribute("aria-label","All OpenLucid games");

  var panel = document.createElement("nav");
  panel.id = "olg-panel"; panel.className = "olg-panel"; panel.hidden = true; panel.setAttribute("aria-label", "OpenLucid games");
  var h = '<div class="olg-h"><b>OpenLucid games</b><a href="/games/">Overview of all games →</a></div><div class="olg-grid">';
  GAMES.forEach(function (g) {
    var isHere = here === g.url;
    h += '<a class="olg-card' + (isHere ? " here" : "") + '" href="' + g.url + '"' + (isHere ? ' aria-current="page"' : "") + '><img src="' + g.img + '" alt="" loading="lazy"><span><b>' + g.name + '</b><i>' + g.line + "</i></span></a>";
  });
  h += '</div><div class="olg-h" style="margin:12px 4px 2px"><a href="/">openlucid.nl home</a><a href="/journey/">Build diary →</a></div>';
  panel.innerHTML = h;

  function toggle(open) {
    panel.hidden = !open; btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".olg-c").textContent = open ? "▴" : "▾";
  }
  btn.addEventListener("click", function (e) { e.stopPropagation(); toggle(panel.hidden); });
  document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target)) toggle(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { toggle(false); btn.focus(); } });
  // keep key presses inside the menu from reaching the game
  panel.addEventListener("keydown", function (e) { if (e.key !== "Escape") e.stopPropagation(); });

  var back = document.createElement("a");
  back.href = "/games/"; back.className = "olg-btn olg-back olg-" + pos; back.innerHTML = "← Games"; back.setAttribute("aria-label", "Back to all games");
  function mount() { document.body.appendChild(back); document.body.appendChild(btn); document.body.appendChild(panel); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
