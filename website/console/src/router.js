import { createRouter, createWebHistory } from "vue-router";
import { session, whenReady } from "./session";

// meta.roles: who may open the page. Pages without roles are open to everyone who is signed in.
const STAFF = ["admin", "researcher"];

const routes = [
  { path: "/signin", name: "signin", component: () => import("./views/SignIn.vue"), meta: { public: true } },
  { path: "/overview", name: "overview", component: () => import("./views/Overview.vue"), meta: { roles: STAFF } },
  { path: "/responses", name: "responses", component: () => import("./views/Responses.vue"), meta: { roles: STAFF } },
  { path: "/responses/:id", name: "response", component: () => import("./views/ResponseDetail.vue") },
  { path: "/responses/:id/edit", name: "edit", component: () => import("./views/EditResponse.vue") },
  { path: "/questionnaires", name: "questionnaires", component: () => import("./views/Questionnaires.vue"), meta: { roles: STAFF } },
  { path: "/users", name: "users", component: () => import("./views/Users.vue"), meta: { roles: ["admin"] } },
  { path: "/documents", name: "documents", component: () => import("./views/Documents.vue"), meta: { roles: [...STAFF, "reviewer"] } },
  { path: "/documents/:id/review", name: "document-review", component: () => import("./views/ReviewDocument.vue"), meta: { roles: [...STAFF, "reviewer"] } },
  // A website page (Hugo), e.g. /pages/review/course/09-how-a-computer-recognises-a-sleep-stage
  { path: "/pages/review/:ref(.*)", name: "page-review", component: () => import("./views/ReviewDocument.vue"), meta: { roles: [...STAFF, "reviewer"] } },
  { path: "/documents/new", name: "document-new", component: () => import("./views/DocumentEditor.vue"), meta: { roles: STAFF } },
  { path: "/documents/:id/edit", name: "document-edit", component: () => import("./views/DocumentEditor.vue"), meta: { roles: STAFF } },
  { path: "/expert-reviews", name: "expert-reviews", component: () => import("./views/ExpertReviews.vue"), meta: { roles: ["admin"] } },
  { path: "/mine", name: "mine", component: () => import("./views/MyAnswers.vue") },
  // Reviewers start at Documents (Overview is for staff only); everyone else at Overview.
  { path: "/:rest(.*)*", name: "home", redirect: () => ({ name: session.role === "reviewer" ? "documents" : "overview" }) },
];

export const router = createRouter({ history: createWebHistory("/"), routes });

router.beforeEach(async (to) => {
  await whenReady;
  // A sign-in link from the email lands here with its code in the query string.
  if (to.query.oobCode && to.name !== "signin") return { name: "signin", query: to.query };
  if (to.meta.public) return true;
  if (!session.user) return { name: "signin", query: { next: to.fullPath } };
  if (to.meta.roles && !to.meta.roles.includes(session.role)) return { name: "mine" };
  return true;
});
