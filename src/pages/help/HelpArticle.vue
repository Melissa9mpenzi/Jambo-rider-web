<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import api from "@/utils/api";

const route = useRoute();
const router = useRouter();
const article = ref(null);
const relatedArticles = ref([]);
const loading = ref(true);
const toc = ref([]);
const pendingVote = ref(null);
const feedbackComment = ref("");
const feedbackSent = ref(false);

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";
}

function buildToc(html) {
  if (!html) return [];
  const temp = document.createElement("div");
  temp.innerHTML = html;
  const items = [];
  temp.querySelectorAll("h1,h2,h3").forEach((heading, index) => {
    const id = `heading-${index}`;
    heading.id = id;
    items.push({
      id,
      text: heading.innerText,
      level: Number(heading.tagName[1]),
    });
  });
  return items;
}

async function loadRelated() {
  if (!article.value?.category) return;
  const res = await api.get("/help/articles/", {
    params: {
      category: article.value.category,
      is_published: true,
      page_size: 5,
      ordering: "-view_count",
    },
  });
  relatedArticles.value = (res.data.results || res.data || [])
    .filter((item) => item.id !== article.value.id)
    .slice(0, 4);
}

async function loadArticle() {
  loading.value = true;
  pendingVote.value = null;
  feedbackComment.value = "";
  feedbackSent.value = false;
  try {
    const res = await api.get(`/help/articles/${route.params.id}/`);
    article.value = res.data;
    toc.value = buildToc(article.value.content_html);
    await loadRelated();
  } finally {
    loading.value = false;
  }
}

const hasToc = computed(() => toc.value.length > 1);

function selectVote(isHelpful) {
  if (!feedbackSent.value) pendingVote.value = isHelpful;
}

async function submitFeedback() {
  if (!article.value?.id || pendingVote.value === null) return;
  await api.post(`/help/articles/${article.value.id}/feedback/`, {
    vote: pendingVote.value ? "up" : "down",
    comment: feedbackComment.value.trim(),
  });
  feedbackSent.value = true;
}

watch(() => route.params.id, loadArticle);
onMounted(loadArticle);
</script>

<template>
  <div class="article-page">
    <div v-if="loading" class="empty-state">Loading article...</div>
    <div v-else-if="!article" class="empty-state">Article not found.</div>
    <template v-else>
      <nav class="breadcrumb">
        <button type="button" @click="router.push('/help')">Help Center</button>
        <span>/</span>
        <span>{{ article.category_detail?.name || "Article" }}</span>
      </nav>

      <div class="layout">
        <article class="article-card">
          <header>
            <h1>{{ article.title }}</h1>
            <p>{{ article.short_description }}</p>
            <div>
              <span v-if="article.updated_at">Updated {{ formatDate(article.updated_at) }}</span>
              <span v-if="article.view_count">{{ article.view_count }} views</span>
              <span v-if="article.category_detail?.name">{{ article.category_detail.name }}</span>
            </div>
          </header>
          <section
            class="help-article"
            v-html="article.content_html || '<p>This article has no content yet.</p>'"
          ></section>
          <section class="feedback-card">
            <p>Was this article helpful?</p>
            <div>
              <button
                type="button"
                :class="{ active: pendingVote === true }"
                @click="selectVote(true)"
              >
                Yes, helpful
              </button>
              <button
                type="button"
                :class="{ active: pendingVote === false }"
                @click="selectVote(false)"
              >
                Not helpful
              </button>
            </div>
            <template v-if="pendingVote !== null && !feedbackSent">
              <textarea
                v-model="feedbackComment"
                rows="2"
                maxlength="1000"
                placeholder="Add a comment (optional)"
              ></textarea>
              <button type="button" class="submit-feedback" @click="submitFeedback">
                Submit feedback
              </button>
            </template>
            <span v-if="feedbackSent">Thanks for your feedback.</span>
          </section>
        </article>

        <aside>
          <section v-if="hasToc" class="side-card">
            <h2>On this page</h2>
            <a
              v-for="item in toc"
              :key="item.id"
              :href="`#${item.id}`"
              :style="{ paddingLeft: `${(item.level - 1) * 12}px` }"
            >
              {{ item.text }}
            </a>
          </section>

          <section v-if="relatedArticles.length" class="side-card">
            <h2>Related Articles</h2>
            <button
              v-for="related in relatedArticles"
              :key="related.id"
              type="button"
              @click="router.push({ name: 'HelpArticle', params: { id: related.id } })"
            >
              {{ related.title }}
            </button>
          </section>
        </aside>
      </div>
    </template>
  </div>
</template>

<style scoped>
.article-page {
  min-height: calc(100vh - 130px);
  padding: 1.5rem;
  background: #f8fafc;
}

.breadcrumb {
  display: flex;
  gap: 0.45rem;
  max-width: 1100px;
  margin: 0 auto 1.25rem;
  color: #64748b;
  font-size: 0.85rem;
}

.breadcrumb button {
  border: 0;
  background: transparent;
  color: #1d9e75;
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(250px, 1fr);
  gap: 1.25rem;
  max-width: 1100px;
  margin: 0 auto;
}

.article-card,
.side-card {
  border-radius: 18px;
  background: white;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.article-card header {
  border-bottom: 1px solid #f1f5f9;
  padding: 2rem;
}

.article-card h1 {
  margin: 0 0 0.7rem;
  color: #1e293b;
}

.article-card p {
  margin: 0 0 1rem;
  color: #64748b;
}

.article-card header div {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  color: #64748b;
  font-size: 0.8rem;
}

.help-article {
  padding: 2rem;
}

.help-article :deep(h1) {
  border-bottom: 2px solid #f1f5f9;
  margin: 1.75rem 0 0.8rem;
  padding-bottom: 0.45rem;
  color: #1e293b;
  font-size: 1.35rem;
}

.help-article :deep(h2) {
  margin: 1.5rem 0 0.65rem;
  color: #1e293b;
  font-size: 1.12rem;
}

.help-article :deep(h3) {
  margin: 1.1rem 0 0.55rem;
  color: #1e293b;
  font-size: 1rem;
}

.help-article :deep(p),
.help-article :deep(li) {
  color: #334155;
  line-height: 1.75;
}

.help-article :deep(blockquote) {
  margin: 1rem 0;
  border-left: 4px solid #1d9e75;
  border-radius: 0 10px 10px 0;
  padding: 0.8rem 1rem;
  background: rgba(29, 158, 117, 0.06);
}

.help-article :deep(img) {
  max-width: 100%;
  border-radius: 12px;
}

.feedback-card {
  display: grid;
  gap: 0.8rem;
  margin: 0 2rem 2rem;
  border-radius: 16px;
  padding: 1rem;
  background: #f8fafc;
}

.feedback-card p {
  margin: 0;
  color: #1e293b;
  font-weight: 600;
}

.feedback-card div {
  display: flex;
  gap: 0.6rem;
}

.feedback-card button {
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  padding: 0.55rem 0.9rem;
  background: white;
  color: #475569;
}

.feedback-card button.active {
  border-color: #1d9e75;
  color: #0f766e;
}

.feedback-card textarea {
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 0.7rem;
}

.feedback-card .submit-feedback {
  justify-self: start;
  border-color: #1d9e75;
  background: #1d9e75;
  color: white;
}

.feedback-card span {
  color: #15803d;
}

.side-card {
  display: grid;
  gap: 0.6rem;
  margin-bottom: 1rem;
  padding: 1rem;
}

.side-card h2 {
  margin: 0 0 0.35rem;
  color: #64748b;
  font-size: 0.76rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.side-card a,
.side-card button {
  border: 0;
  background: transparent;
  color: #334155;
  text-align: left;
}

.empty-state {
  border-radius: 16px;
  padding: 1rem;
  background: white;
  color: #64748b;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
