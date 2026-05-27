<script setup>
import { computed, ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { BookOpen, Search } from "lucide-vue-next";
import api from "@/utils/api";

const router = useRouter();
const role = "courier";
const categories = ref([]);
const featuredArticles = ref([]);
const searchQuery = ref("");
const searchResults = ref([]);
const loading = ref(true);
const error = ref("");

const totalArticles = computed(() =>
  categories.value.reduce((sum, category) => sum + countArticles(category), 0),
);

function countArticles(category) {
  return (
    (category.article_count || 0) +
    (category.children || []).reduce((sum, child) => sum + countArticles(child), 0)
  );
}

async function loadHelpCenter() {
  loading.value = true;
  error.value = "";
  try {
    const [categoryRes, articleRes] = await Promise.all([
      api.get("/help/categories/tree/", { params: { role } }),
      api.get("/help/articles/", {
        params: {
          is_featured: true,
          ordering: "-view_count",
          page_size: 9,
        },
      }),
    ]);
    categories.value = categoryRes.data || [];
    featuredArticles.value = articleRes.data.results || articleRes.data || [];
  } catch (err) {
    error.value =
      err.response?.data?.detail || "Failed to load help center content.";
  } finally {
    loading.value = false;
  }
}

async function searchHelp() {
  if (!searchQuery.value.trim()) {
    searchResults.value = [];
    return;
  }

  try {
    const res = await api.get("/help/search/", {
      params: { q: searchQuery.value.trim(), role },
    });
    searchResults.value = res.data.results || [];
  } catch {
    searchResults.value = [];
  }
}

function openCategory(categoryId) {
  router.push({ name: "HelpCategory", params: { id: categoryId } });
}

function openArticle(articleId) {
  router.push({ name: "HelpArticle", params: { id: articleId } });
}

onMounted(loadHelpCenter);
</script>

<template>
  <div class="help-center-page">
    <section class="hero">
      <div class="hero-badge">Rider Portal</div>
      <h1>Rider Help Center</h1>
      <p>Guides, routes, earnings, and answers written for Jambo riders.</p>

      <label class="search-shell">
        <Search :size="18" />
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search help articles"
          @input="searchHelp"
        />
      </label>

      <div v-if="searchResults.length" class="search-results">
        <button
          v-for="article in searchResults"
          :key="article.id"
          type="button"
          @click="openArticle(article.id)"
        >
          <strong>{{ article.title }}</strong>
          <span>{{ article.short_description }}</span>
        </button>
      </div>
    </section>

    <section class="stats-strip">
      <div>
        <strong>{{ totalArticles }}</strong>
        <span>Articles</span>
      </div>
      <div>
        <strong>{{ categories.length }}</strong>
        <span>Categories</span>
      </div>
      <div>
        <strong>{{ featuredArticles.length }}</strong>
        <span>Featured</span>
      </div>
    </section>

    <section class="content-shell">
      <div class="section-heading">
        <BookOpen :size="18" />
        <h2>Browse by Category</h2>
      </div>

      <div v-if="loading" class="empty-state">Loading help content...</div>
      <div v-else-if="error" class="empty-state error">{{ error }}</div>
      <div v-else-if="!categories.length" class="empty-state">
        No rider help articles have been published yet.
      </div>
      <div v-else class="category-grid">
        <button
          v-for="category in categories"
          :key="category.id"
          type="button"
          class="category-card"
          @click="openCategory(category.id)"
        >
          <span>{{ category.icon || "?" }}</span>
          <strong>{{ category.name }}</strong>
          <small>{{ countArticles(category) }} articles</small>
        </button>
      </div>

      <div v-if="featuredArticles.length" class="featured-block">
        <h2>Popular Articles</h2>
        <div class="article-grid">
          <button
            v-for="article in featuredArticles"
            :key="article.id"
            type="button"
            class="article-card"
            @click="openArticle(article.id)"
          >
            <strong>{{ article.title }}</strong>
            <p>{{ article.short_description }}</p>
            <span>{{ article.view_count }} views</span>
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.help-center-page {
  min-height: calc(100vh - 130px);
  background: #ffffff;
}

.hero {
  padding: 3.5rem 1.25rem 5.25rem;
  background: #0a0b5c;
  color: white;
  text-align: center;
}

.hero-badge {
  display: inline-flex;
  margin-bottom: 0.9rem;
  border-radius: 999px;
  padding: 0.35rem 0.8rem;
  background: rgba(201, 127, 0, 0.92);
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.hero h1 {
  margin: 0 0 0.75rem;
  font-size: clamp(1.7rem, 4vw, 2.5rem);
}

.hero p {
  margin: 0 auto 1.25rem;
  max-width: 620px;
  opacity: 0.84;
}

.search-shell {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  width: min(560px, 100%);
  margin: 0 auto;
  border-radius: 16px;
  padding: 0.9rem 1rem;
  background: white;
  color: #64748b;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.18);
}

.search-shell input {
  width: 100%;
  border: 0;
  outline: 0;
}

.search-results {
  display: grid;
  width: min(560px, 100%);
  margin: 0.7rem auto 0;
  overflow: hidden;
  border-radius: 16px;
  background: white;
  color: #0f172a;
  text-align: left;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.18);
}

.search-results button {
  display: grid;
  gap: 0.2rem;
  border: 0;
  padding: 0.85rem 1rem;
  background: white;
  text-align: left;
}

.search-results button:last-child {
  border-bottom: 0;
}

.search-results span {
  color: #64748b;
  font-size: 0.85rem;
}

.stats-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  width: min(720px, calc(100% - 2.5rem));
  margin: -2.3rem auto 0;
}

.stats-strip div {
  display: grid;
  gap: 0.18rem;
  border-radius: 18px;
  padding: 1rem;
  background: white;
  color: #0f172a;
  text-align: center;
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.1);
}

.stats-strip strong {
  color: #1e3a5f;
  font-size: 1.45rem;
}

.stats-strip span {
  color: #64748b;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.content-shell {
  max-width: 1100px;
  margin: 0 auto;
  padding: 2rem 1.25rem 3rem;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-bottom: 1rem;
}

.section-heading h2,
.featured-block h2 {
  margin: 0;
  color: #1e293b;
  font-size: 1.1rem;
}

.category-grid,
.article-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}

.category-card,
.article-card {
  display: grid;
  gap: 0.5rem;
  min-height: 132px;
  border-radius: 18px;
  padding: 1.2rem;
  background: white;
  color: #1e293b;
  box-shadow: 0 10px 28px rgba(10, 49, 97, 0.08);
  text-align: left;
  transition:
    box-shadow 0.18s ease,
    transform 0.18s ease;
}

.category-card:hover,
.article-card:hover {
  box-shadow: 0 18px 38px rgba(10, 49, 97, 0.14);
  transform: translateY(-2px);
}

.category-card span {
  font-size: 1.5rem;
}

.category-card small,
.article-card p,
.article-card span {
  color: #64748b;
}

.article-card p {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.article-card span {
  align-self: end;
}

.featured-block {
  display: grid;
  gap: 1rem;
  margin-top: 2.5rem;
}

.empty-state {
  border-radius: 16px;
  padding: 1rem;
  background: white;
  color: #64748b;
}

.empty-state.error {
  color: #b91c1c;
}

@media (max-width: 640px) {
  .hero {
    padding-bottom: 4.7rem;
  }

  .stats-strip {
    width: calc(100% - 2rem);
    grid-template-columns: 1fr;
    margin-top: -1.8rem;
  }

  .category-grid,
  .article-grid {
    grid-template-columns: 1fr;
  }
}
</style>
