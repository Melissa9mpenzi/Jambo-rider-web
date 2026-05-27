<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import api from "@/utils/api";

const route = useRoute();
const router = useRouter();
const role = "courier";
const roots = ref([]);
const category = ref(null);
const articles = ref([]);
const loading = ref(true);
const loadingArticles = ref(false);

function findCategory(nodes, id) {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findCategory(node.children || [], id);
    if (found) return found;
  }
  return null;
}

function countArticles(node) {
  return (
    (node.article_count || 0) +
    (node.children || []).reduce((sum, child) => sum + countArticles(child), 0)
  );
}

const breadcrumb = computed(() => {
  const path = [];
  function walk(nodes, targetId, trail) {
    for (const node of nodes) {
      const next = [...trail, node];
      if (node.id === targetId) return next;
      const found = walk(node.children || [], targetId, next);
      if (found) return found;
    }
    return null;
  }
  return category.value ? walk(roots.value, category.value.id, path) || [] : [];
});

async function loadArticles(categoryId) {
  loadingArticles.value = true;
  try {
    const res = await api.get("/help/articles/", {
      params: {
        category: categoryId,
        is_published: true,
        page_size: 50,
        ordering: "-view_count",
      },
    });
    articles.value = res.data.results || res.data || [];
  } finally {
    loadingArticles.value = false;
  }
}

async function loadCategory() {
  loading.value = true;
  const res = await api.get("/help/categories/tree/", { params: { role } });
  roots.value = res.data || [];
  category.value = findCategory(roots.value, route.params.id);
  if (category.value) await loadArticles(category.value.id);
  loading.value = false;
}

function openCategory(id) {
  router.push({ name: "HelpCategory", params: { id } });
}

function openArticle(id) {
  router.push({ name: "HelpArticle", params: { id } });
}

watch(() => route.params.id, loadCategory);
onMounted(loadCategory);
</script>

<template>
  <div class="category-page">
    <div v-if="loading" class="empty-state">Loading category...</div>
    <div v-else-if="!category" class="empty-state">Category not found.</div>
    <template v-else>
      <section class="hero">
        <nav>
          <button type="button" @click="router.push('/help')">Help Center</button>
          <template v-for="crumb in breadcrumb" :key="crumb.id">
            <span>/</span>
            <button type="button" @click="openCategory(crumb.id)">{{ crumb.name }}</button>
          </template>
        </nav>
        <div class="hero-title">
          <span>{{ category.icon || "?" }}</span>
          <div>
            <h1>{{ category.name }}</h1>
            <p>{{ category.description }}</p>
          </div>
        </div>
        <small>{{ countArticles(category) }} articles</small>
      </section>

      <div class="layout">
        <section>
          <div v-if="category.children?.length" class="block">
            <h2>Sub-categories</h2>
            <div class="subcategory-grid">
              <button
                v-for="child in category.children"
                :key="child.id"
                type="button"
                @click="openCategory(child.id)"
              >
                <span>{{ child.icon || "?" }}</span>
                <strong>{{ child.name }}</strong>
                <small>{{ countArticles(child) }} articles</small>
              </button>
            </div>
          </div>

          <div class="block">
            <h2>Articles in this category</h2>
            <div v-if="loadingArticles" class="empty-state">Loading articles...</div>
            <div v-else-if="!articles.length" class="empty-state">
              No published articles in this category yet.
            </div>
            <div v-else class="article-grid">
              <button
                v-for="article in articles"
                :key="article.id"
                type="button"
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
  </div>
</template>

<style scoped>
.category-page {
  min-height: calc(100vh - 130px);
  background: #ffffff;
}

.hero {
  display: grid;
  gap: 1rem;
  padding: 2.25rem 1.25rem 2.75rem;
  background: #0a0b5c;
  color: white;
}

.hero nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  font-size: 0.82rem;
  opacity: 0.84;
}

.hero nav button {
  border: 0;
  background: transparent;
  color: inherit;
}

.hero-title {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.hero-title span {
  font-size: 2rem;
}

.hero h1,
.hero p {
  margin: 0;
}

.hero p {
  opacity: 0.82;
}

.layout {
  max-width: 1100px;
  margin: 0 auto;
  padding: 2rem 1.25rem 3rem;
}

.block {
  display: grid;
  gap: 1rem;
  margin-bottom: 2rem;
}

.block h2 {
  margin: 0;
  color: #1e293b;
  font-size: 1.1rem;
}

.subcategory-grid,
.article-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.subcategory-grid button,
.article-grid button {
  display: grid;
  gap: 0.4rem;
  border: 0;
  border-radius: 16px;
  padding: 1.1rem;
  background: white;
  color: #1e293b;
  text-align: left;
  box-shadow: 0 8px 24px rgba(10, 49, 97, 0.08);
}

.subcategory-grid span {
  font-size: 1.35rem;
}

.subcategory-grid small,
.article-grid p,
.article-grid span {
  color: #64748b;
}

.article-grid p {
  margin: 0;
}

.empty-state {
  border-radius: 16px;
  padding: 1rem;
  background: white;
  color: #64748b;
}
</style>
