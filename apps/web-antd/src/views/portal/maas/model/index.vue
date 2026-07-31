<script lang="ts" setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { createIconifyIcon } from '@vben/icons';

import { Input, Pagination, Tabs, Tag } from 'ant-design-vue';

import type { ModelProduct } from '#/mock/portal/maas-model';

import { MODEL_CATEGORIES, MODEL_PRODUCTS } from '#/mock/portal/maas-model';

const IconSearch = createIconifyIcon('lucide:search');
const IconDownload = createIconifyIcon('lucide:download');
const IconHeart = createIconifyIcon('lucide:heart');
const IconCalendar = createIconifyIcon('lucide:calendar');
const IconUser = createIconifyIcon('lucide:user');

const router = useRouter();

// 筛选状态
const activeCategory = ref<string>('');
const activeSubCategory = ref<string>('');
const searchQuery = ref<string>('');
const currentPage = ref(1);
const pageSize = 12;

// 筛选后的模型列表
const filteredModels = computed(() => {
  let result: ModelProduct[] = [...MODEL_PRODUCTS];

  if (activeCategory.value) {
    const category = MODEL_CATEGORIES.find(
      (c) => c.key === activeCategory.value,
    );
    if (category) {
      result = result.filter((m) => m.category === category.label);
    }
  }

  if (activeSubCategory.value) {
    result = result.filter((m) => m.subCategory === activeSubCategory.value);
  }

  if (searchQuery.value.trim()) {
    const query = searchQuery.value.trim().toLowerCase();
    result = result.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.organization.toLowerCase().includes(query),
    );
  }

  return result;
});

const pagedModels = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredModels.value.slice(start, start + pageSize);
});

const totalCount = computed(() => filteredModels.value.length);

function handleCategoryClick(categoryKey: string) {
  if (activeCategory.value === categoryKey) {
    activeCategory.value = '';
    activeSubCategory.value = '';
  } else {
    activeCategory.value = categoryKey;
    activeSubCategory.value = '';
  }
  currentPage.value = 1;
}

function handleSubCategoryClick(sub: string) {
  if (activeSubCategory.value === sub) {
    activeSubCategory.value = '';
  } else {
    activeSubCategory.value = sub;
  }
  currentPage.value = 1;
}

function handleClearFilter() {
  activeCategory.value = '';
  activeSubCategory.value = '';
  searchQuery.value = '';
  currentPage.value = 1;
}

function handleSearch(value: string) {
  searchQuery.value = value;
  currentPage.value = 1;
}

function handlePageChange(page: number) {
  currentPage.value = page;
}

function switchToDataset() {
  router.push('/portal/maas/dataset');
}

function openDetail(model: ModelProduct) {
  router.push(`/portal/maas/model/${model.id}`);
}

function formatDownloads(count: number): string {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}万`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return String(count);
}
</script>

<template>
  <div class="model-page">
    <!-- 顶部Tab - 与算力市场一致 -->
    <Tabs :active-key="'model'" class="market-tabs" @change="switchToDataset">
      <Tabs.TabPane key="model" tab="模型" />
      <Tabs.TabPane key="dataset" tab="数据集" />
    </Tabs>

    <div class="page-body">
      <!-- 左侧分类栏 -->
      <aside class="page-sidebar">
        <div class="sidebar-title">模型类别</div>

        <div
          class="category-all"
          :class="{ active: !activeCategory && !activeSubCategory }"
          @click="handleClearFilter"
        >
          全部
          <span class="category-count">{{ MODEL_PRODUCTS.length }}</span>
        </div>

        <div class="category-list">
          <div
            v-for="category in MODEL_CATEGORIES"
            :key="category.key"
            class="category-group"
          >
            <div
              class="category-header"
              :class="{ active: activeCategory === category.key }"
              @click="handleCategoryClick(category.key)"
            >
              <span class="category-label">{{ category.label }}</span>
              <span class="category-count">{{ category.count }}</span>
            </div>
            <div class="category-children">
              <span
                v-for="sub in category.children"
                :key="sub"
                class="sub-tag"
                :class="{ active: activeSubCategory === sub }"
                @click.stop="handleSubCategoryClick(sub)"
              >
                {{ sub }}
              </span>
            </div>
          </div>
        </div>
      </aside>

      <!-- 右侧内容区 -->
      <main class="page-content">
        <div class="content-toolbar">
          <Input
            :value="searchQuery"
            placeholder="搜索模型名称..."
            allow-clear
            class="content-search-input"
            @change="(e: any) => handleSearch(e.target.value || '')"
            @press-enter="(e: any) => handleSearch(e.target.value || '')"
          >
            <template #prefix>
              <IconSearch class="search-icon" />
            </template>
          </Input>
        </div>

        <div v-if="activeCategory || activeSubCategory" class="filter-tags-bar">
          <Tag
            v-if="activeCategory"
            closable
            color="blue"
            @close="
              activeCategory = '';
              activeSubCategory = '';
            "
          >
            {{ MODEL_CATEGORIES.find((c) => c.key === activeCategory)?.label }}
          </Tag>
          <Tag
            v-if="activeSubCategory"
            closable
            color="blue"
            @close="activeSubCategory = ''"
          >
            {{ activeSubCategory }}
          </Tag>
          <a class="clear-link" @click="handleClearFilter">清除全部</a>
        </div>

        <div v-if="pagedModels.length > 0" class="model-grid">
          <div
            v-for="model in pagedModels"
            :key="model.id"
            class="model-card"
            @click="openDetail(model)"
          >
            <h3 class="card-name">{{ model.name }}</h3>
            <div class="card-tags">
              <Tag class="card-tag card-tag--task" color="blue">
                {{ model.category }}
              </Tag>
              <Tag class="card-tag card-tag--sub">
                {{ model.subCategory }}
              </Tag>
            </div>
            <p class="card-desc">{{ model.description }}</p>
            <div class="card-footer">
              <div class="card-meta">
                <span class="meta-item">
                  <IconUser class="meta-icon" />
                  {{ model.organization }}
                </span>
                <span class="meta-item">
                  <IconCalendar class="meta-icon" />
                  {{ model.updateDate }}
                </span>
                <span class="meta-item">
                  <IconDownload class="meta-icon" />
                  {{ formatDownloads(model.downloads) }}
                </span>
                <span class="meta-item">
                  <IconHeart class="meta-icon" />
                  {{ model.likes }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="model-empty">
          <IconSearch class="empty-icon" />
          <p>未找到匹配的模型</p>
          <a class="clear-link" @click="handleClearFilter">清除筛选条件</a>
        </div>

        <div v-if="totalCount > pageSize" class="model-pagination">
          <Pagination
            v-model:current="currentPage"
            :total="totalCount"
            :page-size="pageSize"
            :show-total="(total: number) => `共 ${total} 条`"
            show-size-changer
            show-quick-jumper
            size="small"
            @change="handlePageChange"
          />
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.model-page {
  padding: 0;
  padding: 20px 24px;
  background: #f5f7fa;
}

/* 顶部Tab - 与算力市场一致 */
.market-tabs {
  margin-bottom: 16px;
}

.page-body {
  display: flex;
  gap: 20px;
  min-height: 600px;
}

/* 左侧分类栏 */
.page-sidebar {
  position: sticky;
  top: 72px;
  flex-shrink: 0;
  align-self: flex-start;
  width: 260px;
  max-height: calc(100vh - 80px);
  padding: 16px;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.sidebar-title {
  padding-bottom: 10px;
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
  border-bottom: 1px solid #f0f0f0;
}

.category-all {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  margin-bottom: 8px;
  font-size: 14px;
  color: #555;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
}

.category-all:hover {
  color: #1677ff;
  background: #f0f5ff;
}

.category-all.active {
  font-weight: 500;
  color: #1677ff;
  background: #e6f4ff;
}

.category-count {
  padding: 0 8px;
  font-size: 12px;
  line-height: 18px;
  color: #8c8c8c;
  background: #f5f5f5;
  border-radius: 10px;
}

.category-all.active .category-count {
  color: #1677ff;
  background: #e6f4ff;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.category-group {
  padding-bottom: 8px;
  margin-bottom: 4px;
  border-bottom: 1px solid #f5f5f5;
}

.category-group:last-child {
  margin-bottom: 0;
  border-bottom: none;
}

.category-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
}

.category-header:hover {
  background: #fafafa;
}

.category-header.active {
  background: #e6f4ff;
}

.category-label {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a2e;
}

.category-header.active .category-label {
  color: #1677ff;
}

.category-children {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 12px 4px 16px;
}

.sub-tag {
  display: inline-block;
  padding: 3px 10px;
  font-size: 12px;
  line-height: 20px;
  color: #555;
  cursor: pointer;
  background: #f5f5f5;
  border-radius: 4px;
  transition: all 0.2s;
}

.sub-tag:hover {
  color: #1677ff;
  background: #e6f4ff;
}

.sub-tag.active {
  color: #fff;
  background: #1677ff;
}

/* 右侧内容区 */
.page-content {
  flex: 1;
  min-width: 0;
}

.content-toolbar {
  margin-bottom: 16px;
}

.content-search-input {
  max-width: 360px;
}

.content-search-input :deep(.ant-input-affix-wrapper) {
  border-radius: 8px;
}

.search-icon {
  font-size: 15px;
  color: #bfbfbf;
}

.filter-tags-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}

.clear-link {
  margin-left: 4px;
  font-size: 13px;
  color: #1677ff;
  cursor: pointer;
}

.clear-link:hover {
  color: #4096ff;
}

/* 模型卡片网格 */
.model-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.model-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  cursor: pointer;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  transition: all 0.25s;
}

.model-card:hover {
  border-color: transparent;
  box-shadow: 0 4px 16px rgb(0 0 0 / 12%);
}

.card-name {
  margin: 0 0 10px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
  color: #1a1a2e;
  word-break: break-all;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.card-tag {
  padding: 0 8px;
  margin: 0;
  font-size: 12px;
  line-height: 20px;
  border-radius: 4px;
}

.card-tag--sub {
  color: #666;
  background: #f5f5f5;
  border: none;
}

.card-desc {
  display: -webkit-box;
  flex: 1;
  margin: 0 0 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 2;
  font-size: 13px;
  line-height: 1.7;
  color: #8c8c8c;
  -webkit-box-orient: vertical;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid #f5f5f5;
}

.card-meta {
  display: flex;
  gap: 12px;
}

.meta-item {
  display: flex;
  gap: 4px;
  align-items: center;
  font-size: 12px;
  color: #8c8c8c;
}

.meta-icon {
  font-size: 13px;
  color: #bfbfbf;
}

/* 空状态 */
.model-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: #8c8c8c;
}

.empty-icon {
  margin-bottom: 16px;
  font-size: 48px;
  color: #d9d9d9;
}

.model-empty p {
  margin: 0 0 8px;
  font-size: 14px;
}

.model-pagination {
  display: flex;
  justify-content: center;
  padding-bottom: 16px;
  margin-top: 24px;
}

@media (max-width: 1200px) {
  .model-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .page-body {
    flex-direction: column;
  }

  .page-sidebar {
    position: static;
    width: 100%;
    max-height: none;
  }

  .model-grid {
    grid-template-columns: 1fr;
  }
}
</style>
