<script setup>
import { ref, onMounted } from "vue";
import { collection, getDocs, getDoc, deleteDoc, doc, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import { isAdmin, canEditDocuments } from "../session";
import { when, docLink, loadReviewPages, SITE } from "../lib/format";
import { STATUS_LABELS, reviewIdForDocument } from "../../../assets/js/verification.js";

const SECTION_LABELS = { course: "Course", research: "Research", "": "Page" };

// Working documents (e.g. a PhD proposal draft): readable by anyone with the link (rules: firestore.rules),
// but only staff can see this list, and only staff can create/edit/delete. To add one: "New document".
const rows = ref([]);
const loading = ref(true);
const copied = ref("");
// Website pages with a verification label (the course, research, the proposal…), from the website itself.
const pages = ref([]);
const pagesLoading = ref(true);
const pagesProblem = ref("");

onMounted(() => { load(); loadPages(); });

async function loadPages() {
  pagesLoading.value = true;
  pagesProblem.value = "";
  try {
    const list = await loadReviewPages();
    const reviews = await Promise.all(list.map((p) => getDoc(doc(db, "reviews", p.id)).catch(() => null)));
    pages.value = list.map((p, i) => ({ ...p, reviewStatus: reviews[i]?.exists() ? reviews[i].data().status : null }));
  } catch (e) {
    console.error(e);
    pagesProblem.value = e.message;
  } finally {
    pagesLoading.value = false;
  }
}

async function load() {
  loading.value = true;
  try {
    const snap = await getDocs(query(collection(db, "documents"), orderBy("updatedAt", "desc")));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const reviews = await Promise.all(list.map((r) => getDoc(doc(db, "reviews", reviewIdForDocument(r.id))).catch(() => null)));
    list.forEach((r, i) => { r.review = reviews[i]?.exists() ? reviews[i].data().status : null; });
    rows.value = list;
  } finally {
    loading.value = false;
  }
}

async function copy(id) {
  try {
    await navigator.clipboard.writeText(docLink(id));
    copied.value = id;
    setTimeout(() => { if (copied.value === id) copied.value = ""; }, 2000);
  } catch (e) {
    console.error(e);
  }
}

async function remove(row) {
  if (!confirm(`Delete "${row.title}"? This can't be undone.`)) return;
  await deleteDoc(doc(db, "documents", row.id));
  rows.value = rows.value.filter((r) => r.id !== row.id);
}
</script>

<template>
  <div class="page-head">
    <div>
      <h1>Documents</h1>
      <p class="muted">Working documents, each readable by anyone who has its link — nothing here is public otherwise.</p>
    </div>
    <RouterLink v-if="canEditDocuments()" to="/documents/new" class="button">New document</RouterLink>
  </div>

  <div class="card">
    <div class="table-wrap">
      <p v-if="loading" class="empty">Loading…</p>
      <table v-else-if="rows.length">
        <thead><tr><th>Title</th><th>Status</th><th title="The status set in the review. The public page shows a lower one if claims or text changed since; open Review to see why.">Review status (as set)</th><th>Updated</th><th></th></tr></thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id">
            <td>{{ r.title }}<div class="muted" v-if="r.audience">For {{ r.audience }}</div></td>
            <td><span class="pill" :class="r.status === 'shared' ? 'open' : 'closed'">{{ r.status === "shared" ? "Shared" : "Draft" }}</span></td>
            <td><span class="pill" :class="r.review === 'published' || r.review === 'human-reviewed' ? 'open' : 'closed'">{{ r.review ? STATUS_LABELS[r.review] : "Not yet verified" }}</span></td>
            <td class="nowrap">{{ when(r.updatedAt) }}</td>
            <td class="nowrap">
              <button type="button" class="ghost small" @click="copy(r.id)">{{ copied === r.id ? "Copied!" : "Copy link" }}</button>
              <RouterLink :to="`/documents/${r.id}/review`" class="ghost small">Review</RouterLink>
              <RouterLink v-if="canEditDocuments()" :to="`/documents/${r.id}/edit`" class="ghost small">Edit</RouterLink>
              <button v-if="isAdmin()" type="button" class="ghost small" @click="remove(r)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-else class="empty">No documents yet.</p>
    </div>
  </div>

  <h2>Website pages</h2>
  <p class="muted">Pages on openlucid.nl that carry a verification label. Their text comes from the live website; a page's label changes when the website is next deployed. To hide a page while it's being reviewed, put <code>review: draft</code> in its front matter.</p>
  <div class="card">
    <div class="table-wrap">
      <p v-if="pagesLoading" class="empty">Loading…</p>
      <p v-else-if="pagesProblem" class="empty">{{ pagesProblem }}</p>
      <table v-else-if="pages.length">
        <thead><tr><th>Page</th><th>Section</th><th title="The status set in the review. The website shows a lower one if claims or text changed since; open Review to see why.">Review status (as set)</th><th></th></tr></thead>
        <tbody>
          <tr v-for="p in pages" :key="p.id">
            <td>{{ p.title }}<div class="muted small">{{ p.url }}<template v-if="p.review === 'draft'"> · hidden (review: draft)</template></div></td>
            <td>{{ SECTION_LABELS[p.section] || p.section }}</td>
            <td><span class="pill" :class="p.reviewStatus === 'published' || p.reviewStatus === 'human-reviewed' ? 'open' : 'closed'">{{ p.reviewStatus ? STATUS_LABELS[p.reviewStatus] : "Not yet verified" }}</span></td>
            <td class="nowrap">
              <a :href="`${SITE}${p.url}`" target="_blank" rel="noopener" class="ghost small">Open</a>
              <RouterLink :to="`/pages/review/${p.ref}`" class="ghost small">Review</RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-else class="empty">No labelled pages on the website.</p>
    </div>
  </div>
</template>
