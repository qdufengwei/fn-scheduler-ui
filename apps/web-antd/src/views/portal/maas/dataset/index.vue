<script lang="ts" setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { createIconifyIcon } from '@vben/icons';

import { Input, Pagination, Select, Tabs, Tag } from 'ant-design-vue';

import type { DatasetProduct } from '#/mock/portal/maas-dataset';

import {
  DATASET_CATEGORIES,
  DATASET_PRODUCTS,
} from '#/mock/portal/maas-dataset';

const IconSearch = createIconifyIcon('lucide:search');
const IconDownload = createIconifyIcon('lucide:download');
const IconHardDrive = createIconifyIcon('lucide:hard-drive');

const router = useRouter();

// 筛选状态
const activeCategory = ref<string>('');
const activeSubCategory = ref<string>('');
const searchQuery = ref<string>('');
const currentPage = ref(1);
const pageSize = 20;
const sortBy = ref<string>('default');

// 侧栏视图：按任务 / 按组织
const sidebarView = ref<'task' | 'org'>('task');

// 按组织分类 - 基于数据集实际organization字段
const ORG_CATEGORIES = [
  { key: 'openslr', label: 'OpenSLR', count: 2 },
  { key: 'huggingface', label: 'HuggingFace', count: 1 },
  { key: 'belle', label: 'BELLE', count: 1 },
  { key: 'nyu', label: 'NYU ML Lab', count: 1 },
  { key: 'ilsvrc', label: 'ILSVRC', count: 1 },
  { key: 'stanford', label: 'Stanford', count: 1 },
  { key: 'commoncrawl', label: 'Common Crawl', count: 1 },
  { key: 'vision-group', label: 'Vision Group', count: 1 },
  { key: 'activitynet', label: 'ActivityNet', count: 1 },
  { key: 'wikimedia', label: 'Wikimedia', count: 1 },
  { key: 'keithito', label: 'Keith Ito', count: 1 },
  { key: 'icdar', label: 'ICDAR', count: 1 },
  { key: 'microsoft', label: 'Microsoft Research', count: 1 },
  { key: 'virginia', label: 'Virginia-Maryland', count: 1 },
  { key: 'deepchem', label: 'DeepChem', count: 1 },
  { key: 'moka-ai', label: 'Moka AI', count: 1 },
  { key: 'laion', label: 'LAION', count: 1 },
  { key: 'karolpiczak', label: 'Karol Piczak', count: 1 },
  { key: 'silk-road', label: 'Silk Road', count: 1 },
];

const activeOrg = ref<string>('');

const sortOptions = [
  { value: 'default', label: '综合排序' },
  { value: 'downloads', label: '下载量最多' },
  { value: 'likes', label: '点赞最多' },
  { value: 'newest', label: '最近更新' },
];

const filteredDatasets = computed(() => {
  let result: DatasetProduct[] = [...DATASET_PRODUCTS];

  if (sidebarView.value === 'task') {
    if (activeCategory.value) {
      const category = DATASET_CATEGORIES.find(
        (c) => c.key === activeCategory.value,
      );
      if (category) {
        result = result.filter((d) => d.category === category.label);
      }
    }
    if (activeSubCategory.value) {
      result = result.filter((d) => d.subCategory === activeSubCategory.value);
    }
  } else {
    if (activeOrg.value) {
      const org = ORG_CATEGORIES.find((o) => o.key === activeOrg.value);
      if (org) {
        result = result.filter((d) => d.organization === org.label);
      }
    }
  }

  if (searchQuery.value.trim()) {
    const query = searchQuery.value.trim().toLowerCase();
    result = result.filter(
      (d) =>
        d.name.toLowerCase().includes(query) ||
        d.organization.toLowerCase().includes(query),
    );
  }

  if (sortBy.value === 'downloads') {
    result = [...result].toSorted((a, b) => b.downloads - a.downloads);
  } else if (sortBy.value === 'likes') {
    result = [...result].toSorted((a, b) => b.likes - a.likes);
  } else if (sortBy.value === 'newest') {
    result = [...result].toSorted(
      (a, b) =>
        new Date(b.updateDate).getTime() - new Date(a.updateDate).getTime(),
    );
  }

  return result;
});

const pagedDatasets = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredDatasets.value.slice(start, start + pageSize);
});

const totalCount = computed(() => filteredDatasets.value.length);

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

function handleOrgClick(orgKey: string) {
  if (activeOrg.value === orgKey) {
    activeOrg.value = '';
  } else {
    activeOrg.value = orgKey;
  }
  currentPage.value = 1;
}

function handleClearFilter() {
  activeCategory.value = '';
  activeSubCategory.value = '';
  activeOrg.value = '';
  searchQuery.value = '';
  currentPage.value = 1;
}

function handleSidebarViewChange(view: 'task' | 'org') {
  sidebarView.value = view;
  activeCategory.value = '';
  activeSubCategory.value = '';
  activeOrg.value = '';
  currentPage.value = 1;
}

function handleSearch(value: string) {
  searchQuery.value = value;
  currentPage.value = 1;
}

function handlePageChange(page: number) {
  currentPage.value = page;
}

function switchToModel() {
  router.push('/portal/maas/model');
}

function openDetail(ds: DatasetProduct) {
  router.push(`/portal/maas/dataset/${ds.id}`);
}

function formatDownloads(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}m`;
  }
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
  <div class="dataset-page">
    <!-- 顶部Tab - 与算力市场一致 -->
    <Tabs :active-key="'dataset'" class="market-tabs" @change="switchToModel">
      <Tabs.TabPane key="model" tab="模型" />
      <Tabs.TabPane key="dataset" tab="数据集" />
    </Tabs>

    <div class="page-body">
      <!-- 左侧分类栏 -->
      <aside class="page-sidebar">
        <div class="sidebar-title">全部数据集</div>

        <!-- 按任务/按组织 Tab -->
        <div class="sidebar-tabs">
          <div
            class="sidebar-tab"
            :class="{ active: sidebarView === 'task' }"
            @click="handleSidebarViewChange('task')"
          >
            按任务
          </div>
          <div
            class="sidebar-tab"
            :class="{ active: sidebarView === 'org' }"
            @click="handleSidebarViewChange('org')"
          >
            按组织
          </div>
        </div>

        <!-- 全部 -->
        <div
          class="category-all"
          :class="{
            active:
              sidebarView === 'task'
                ? !activeCategory && !activeSubCategory
                : !activeOrg,
          }"
          @click="handleClearFilter"
        >
          全部
          <span class="category-count">{{ DATASET_PRODUCTS.length }}</span>
        </div>

        <!-- 按任务视图 -->
        <template v-if="sidebarView === 'task'">
          <div class="category-list">
            <div
              v-for="category in DATASET_CATEGORIES"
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
        </template>

        <!-- 按组织视图 -->
        <template v-if="sidebarView === 'org'">
          <div class="org-list">
            <div
              v-for="org in ORG_CATEGORIES"
              :key="org.key"
              class="org-item"
              :class="{ active: activeOrg === org.key }"
              @click="handleOrgClick(org.key)"
            >
              <span class="org-label">{{ org.label }}</span>
              <span class="org-count">{{ org.count }}</span>
            </div>
          </div>
        </template>
      </aside>

      <!-- 右侧内容区 -->
      <main class="page-content">
        <div class="content-toolbar">
          <Input
            :value="searchQuery"
            placeholder="输入关键字 搜索您想要的数据集"
            allow-clear
            class="content-search-input"
            @change="(e: any) => handleSearch(e.target.value || '')"
            @press-enter="(e: any) => handleSearch(e.target.value || '')"
          >
            <template #prefix>
              <IconSearch class="search-icon" />
            </template>
          </Input>
          <Select
            v-model:value="sortBy"
            :options="sortOptions"
            size="small"
            class="sort-select"
          />
        </div>

        <div
          v-if="activeCategory || activeSubCategory || activeOrg"
          class="filter-tags-bar"
        >
          <Tag v-if="activeOrg" closable color="blue" @close="activeOrg = ''">
            {{ ORG_CATEGORIES.find((o) => o.key === activeOrg)?.label }}
          </Tag>
          <Tag
            v-if="activeCategory"
            closable
            color="blue"
            @close="
              activeCategory = '';
              activeSubCategory = '';
            "
          >
            {{
              DATASET_CATEGORIES.find((c) => c.key === activeCategory)?.label
            }}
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

        <div v-if="pagedDatasets.length > 0" class="dataset-list">
          <div
            v-for="ds in pagedDatasets"
            :key="ds.id"
            class="dataset-row"
            @click="openDetail(ds)"
          >
            <div class="row-main">
              <h3 class="row-name">{{ ds.name }}</h3>
              <p class="row-desc">{{ ds.description }}</p>
              <div class="row-tags">
                <Tag class="row-tag row-tag--task" color="blue">
                  {{ ds.subCategory }}
                </Tag>
                <Tag class="row-tag row-tag--size">
                  <IconHardDrive class="row-tag-icon" />{{ ds.size }}
                </Tag>
                <Tag class="row-tag row-tag--format">{{ ds.format }}</Tag>
                <Tag class="row-tag">{{ ds.license }}</Tag>
                <Tag v-for="lang in ds.language" :key="lang" class="row-tag">{{
                  lang
                }}</Tag>
              </div>
              <div class="row-meta">
                <span class="row-meta-item row-meta-org"
                  >{{ ds.organization }} 提供</span
                >
                <span class="row-meta-sep">|</span>
                <span class="row-meta-item">
                  <IconDownload class="row-meta-icon" />{{
                    formatDownloads(ds.downloads)
                  }}
                  下载
                </span>
                <span class="row-meta-sep">|</span>
                <span class="row-meta-item">
                  <IconHardDrive class="row-meta-icon" />{{ ds.size }}
                </span>
                <span class="row-meta-sep">|</span>
                <span class="row-meta-item"> {{ ds.updateDate }} 更新 </span>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="dataset-empty">
          <IconSearch class="empty-icon" />
          <p>未找到匹配的数据集</p>
          <a class="clear-link" @click="handleClearFilter">清除筛选条件</a>
        </div>

        <div v-if="totalCount > pageSize" class="dataset-pagination">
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
.dataset-page {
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

/* 侧栏Tab - 按任务/按组织 */
.sidebar-tabs {
  display: flex;
  gap: 0;
  margin-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.sidebar-tab {
  flex: 1;
  padding: 8px 0;
  margin-bottom: -1px;
  font-size: 13px;
  color: #666;
  text-align: center;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.sidebar-tab:hover {
  color: #1677ff;
}

.sidebar-tab.active {
  font-weight: 500;
  color: #1677ff;
  border-bottom-color: #1677ff;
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

/* 按任务 - 分类列表 */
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

/* 按组织 - 组织列表 */
.org-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.org-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  font-size: 14px;
  color: #555;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
}

.org-item:hover {
  color: #1677ff;
  background: #f0f5ff;
}

.org-item.active {
  font-weight: 500;
  color: #1677ff;
  background: #e6f4ff;
}

.org-label {
  font-weight: 500;
}

.org-count {
  padding: 0 8px;
  font-size: 12px;
  line-height: 18px;
  color: #8c8c8c;
  background: #f5f5f5;
  border-radius: 10px;
}

.org-item.active .org-count {
  color: #1677ff;
  background: #e6f4ff;
}

/* 右侧内容区 */
.page-content {
  flex: 1;
  min-width: 0;
}

.content-toolbar {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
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

.sort-select {
  width: 120px;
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

/* 数据集列表行 */
.dataset-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dataset-row {
  padding: 20px 24px;
  cursor: pointer;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  transition: all 0.2s;
}

.dataset-row:hover {
  border-color: transparent;
  box-shadow: 0 4px 16px rgb(0 0 0 / 12%);
}

.row-main {
  flex: 1;
  min-width: 0;
}

.row-name {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.5;
  color: #1a1a2e;
}

.row-name:hover {
  color: #1677ff;
}

.row-desc {
  display: -webkit-box;
  margin: 0 0 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 2;
  font-size: 13px;
  line-height: 1.6;
  color: #8c8c8c;
  -webkit-box-orient: vertical;
}

.row-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.row-tag {
  padding: 0 8px;
  margin: 0;
  font-size: 12px;
  line-height: 20px;
  color: #666;
  background: #f5f5f5;
  border: none;
  border-radius: 4px;
}

.row-tag--task {
  color: #1677ff;
  background: #e6f4ff;
}

.row-tag--size {
  color: #52c41a;
  background: #f6ffed;
}

.row-tag--format {
  color: #d46b08;
  background: #fff2e8;
}

.row-tag-icon {
  margin-right: 2px;
  font-size: 11px;
  vertical-align: -1px;
}

/* 元信息行 */
.row-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0;
  align-items: center;
  margin-top: 10px;
}

.row-meta-item {
  display: inline-flex;
  gap: 3px;
  align-items: center;
  font-size: 12px;
  color: #8c8c8c;
}

.row-meta-org {
  font-weight: 500;
  color: #555;
}

.row-meta-icon {
  font-size: 13px;
  color: #bfbfbf;
}

.row-meta-sep {
  margin: 0 8px;
  font-size: 12px;
  color: #d9d9d9;
}

.dataset-empty {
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

.dataset-empty p {
  margin: 0 0 8px;
  font-size: 14px;
}

.dataset-pagination {
  display: flex;
  justify-content: center;
  padding-bottom: 16px;
  margin-top: 24px;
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

  .dataset-row {
    padding: 16px;
  }

  .row-meta {
    flex-wrap: wrap;
  }

  .content-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .content-search-input {
    max-width: none;
  }
}
</style>
