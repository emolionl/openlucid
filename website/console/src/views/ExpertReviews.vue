<script setup>
import { ref, computed, onMounted } from "vue";
import { collectionGroup, getDocs, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { session } from "../session";
import { when, SITE } from "../lib/format";

// Reviews by outside experts, signed in with ORCID on openlucid.nl/review/ (see functions/orcid.js).
// They arrive as "pending"; only approved ones count on the site (/api/verified). Admins only.
const VERDICT = { correct: "Correct", change: "Needs a change", cantjudge: "Can't judge" };
const FILTERS = [["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["all", "All"]];

const rows = ref([]);
const items = ref({});
const loading = ref(true);
const problem = ref("");
const filter = ref("pending");
const busy = ref({});

onMounted(async () => {
  try {
    const [snap, claims] = await Promise.all([
      getDocs(collectionGroup(db, "expertReviews")),
      fetch(`${SITE}/games/dream-market/claims.json`).then((r) => r.json()).catch(() => ({ items: [] })),
    ]);
    items.value = Object.fromEntries((claims.items || []).map((i) => [i.item, i]));
    rows.value = snap.docs
      .map((d) => ({ id: d.id, ref: d.ref, item: d.ref.parent.parent.id.replace(/^item:/, ""), ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  } catch (e) {
    console.error(e);
    problem.value = "The reviews couldn't be loaded (" + (e.code || e.message) + ").";
  } finally {
    loading.value = false;
  }
});

const shown = computed(() => rows.value.filter((r) => filter.value === "all" || r.status === filter.value));
const count = (s) => rows.value.filter((r) => s === "all" || r.status === s).length;

function claimsOf(r) {
  const it = items.value[r.item];
  const list = it ? it.claims : Object.keys(r.verdicts || {}).map((id) => ({ id, label: id, text: "" }));
  return list.map((c) => ({ ...c, verdict: (r.verdicts || {})[c.id] })).filter((c) => c.verdict);
}
const titleOf = (r) => items.value[r.item]?.title || r.item;
const thumbOf = (r) => `${SITE}/games/dream-market/thumbs/${r.item.split(":")[1]}.jpg`;

async function decide(r, status) {
  busy.value = { ...busy.value, [r.id]: true };
  try {
    await updateDoc(r.ref, { status, approvedAt: serverTimestamp(), approvedBy: session.user.uid });
    r.status = status;
    r.approvedAt = { seconds: Date.now() / 1000 };
  } catch (e) {
    console.error(e);
    problem.value = "Not saved (" + (e.code || e.message) + ").";
  } finally {
    busy.value = { ...busy.value, [r.id]: false };
  }
}
</script>

<template>
  <div class="page-head">
    <div>
      <h1>Expert reviews</h1>
      <p class="muted">Researchers who signed in with ORCID on <a :href="`${SITE}/review/`" target="_blank" rel="noopener">openlucid.nl/review</a>. Nothing shows on the site until you approve it; a name shows only if the reviewer ticked the box.</p>
    </div>
  </div>

  <div class="er-filters" role="tablist" aria-label="Filter reviews">
    <button v-for="[k, label] in FILTERS" :key="k" type="button" role="tab" :aria-selected="filter === k" :class="{ on: filter === k }" @click="filter = k">
      {{ label }} <span class="muted">{{ count(k) }}</span>
    </button>
  </div>

  <p v-if="problem" class="status err">{{ problem }}</p>
  <p v-if="loading" class="muted">Loading…</p>
  <p v-else-if="!shown.length" class="card empty" style="padding:18px">No {{ filter === "all" ? "" : filter }} reviews.</p>

  <article v-for="r in shown" :key="r.ref.path" class="card er">
    <div class="er-head">
      <a :href="`${SITE}/review/?item=${encodeURIComponent(r.item)}`" target="_blank" rel="noopener"><img :src="thumbOf(r)" alt=""></a>
      <div class="er-who">
        <h2>{{ titleOf(r) }}</h2>
        <p>
          <b>{{ r.orcidName }}</b>
          · <a :href="`https://orcid.org/${r.orcid}`" target="_blank" rel="noopener">ORCID {{ r.orcid }}</a>
          · {{ when(r.createdAt) }}
        </p>
        <p class="muted">{{ r.showName ? "May show their name and ORCID iD on the site" : "Wants to stay anonymous on the site" }}</p>
      </div>
      <span class="er-chip" :class="r.status">{{ r.status }}</span>
    </div>

    <ul class="er-claims">
      <li v-for="c in claimsOf(r)" :key="c.id" :class="c.verdict.v">
        <div class="er-v">{{ VERDICT[c.verdict.v] || c.verdict.v }}</div>
        <div>
          <p class="er-label">{{ c.label }}</p>
          <p v-if="c.text" class="er-text">{{ c.text }}</p>
          <p v-if="c.verdict.note" class="er-note">“{{ c.verdict.note }}”</p>
        </div>
      </li>
    </ul>
    <p v-if="r.notes" class="er-note er-general"><b>Anything else:</b> “{{ r.notes }}”</p>

    <div class="er-actions">
      <button v-if="r.status !== 'approved'" type="button" class="primary" :disabled="busy[r.id]" @click="decide(r, 'approved')">Approve</button>
      <button v-if="r.status !== 'rejected'" type="button" :disabled="busy[r.id]" @click="decide(r, 'rejected')">Reject</button>
      <button v-if="r.status !== 'pending'" type="button" class="ghost" :disabled="busy[r.id]" @click="decide(r, 'pending')">Back to pending</button>
      <a :href="items[r.item]?.game ? SITE + items[r.item].game : `${SITE}/games/dream-market/`" target="_blank" rel="noopener" class="muted">Open in the game</a>
      <span v-if="r.status !== 'pending' && r.approvedAt" class="muted">Decided {{ when(r.approvedAt) }}</span>
    </div>
  </article>

  <p class="muted" style="margin-top:14px">Approving tells the site that this expert checked these sentences. If a review says "Needs a change", fix the text in the game first, then approve or reject the review.</p>
</template>

<style scoped>
.er-filters { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 14px; }
.er-filters button { border-radius: 999px; }
.er-filters button.on { border-color: var(--lavender); background: rgba(140, 152, 255, 0.15); }
.er { padding: 16px 18px; margin: 0 0 14px; }
.er-head { display: grid; grid-template-columns: 140px minmax(0, 1fr) auto; gap: 14px; align-items: start; }
.er-head img { width: 140px; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 10px; border: 1px solid var(--line); display: block; }
.er-who h2 { margin: 0 0 4px; font-size: 1.1rem; }
.er-who p { margin: 0 0 2px; }
.er-chip { font-size: 0.8rem; border-radius: 999px; padding: 3px 10px; border: 1px solid var(--line); text-transform: capitalize; }
.er-chip.pending { color: var(--moonlight); border-color: rgba(240, 196, 104, 0.5); }
.er-chip.approved { color: var(--ok); border-color: rgba(125, 211, 168, 0.5); }
.er-chip.rejected { color: #ff8f8f; border-color: rgba(255, 107, 107, 0.5); }
.er-claims { list-style: none; margin: 14px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.er-claims li { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 12px; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--line); }
.er-claims li.correct .er-v { color: var(--ok); }
.er-claims li.change .er-v { color: var(--moonlight); }
.er-claims li.cantjudge .er-v { color: var(--muted); }
.er-v { font-weight: 600; font-size: 0.92rem; }
.er-label { margin: 0; font-size: 0.82rem; color: var(--muted); }
.er-text { margin: 2px 0 0; }
.er-note { margin: 6px 0 0; font-style: italic; }
.er-general { margin-top: 12px; }
.er-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 14px; }
@media (max-width: 640px) {
  .er-head { grid-template-columns: minmax(0, 1fr); }
  .er-claims li { grid-template-columns: minmax(0, 1fr); gap: 4px; }
}
</style>
