<script lang="ts" setup>
import type {
  Modality,
  TokenModel,
  TokenModelCategory,
} from '#/mock/portal/token-market';

import { computed, ref } from 'vue';

import { createIconifyIcon } from '@vben/icons';

import { Drawer, Input, Pagination, Tag } from 'ant-design-vue';

import {
  MODALITY_LABELS,
  MODEL_CATEGORY_LABELS,
  TOKEN_MODELS,
  TOKEN_VENDORS,
} from '#/mock/portal/token-market';

const IconSearch = createIconifyIcon('lucide:search');
const IconCalendar = createIconifyIcon('lucide:calendar');
const IconCpu = createIconifyIcon('lucide:cpu');
const IconLayers = createIconifyIcon('lucide:layers');
const IconCode = createIconifyIcon('lucide:code');
const IconArrowRight = createIconifyIcon('lucide:arrow-right');

// 厂商真实 logo（SVG 资源，按 vendorId 映射）
const vendorLogoModules = import.meta.glob('#/assets/vendors/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const vendorIdToLogo: Record<number, string> = {
  1: 'deepseek',
  2: 'zhipu',
  3: 'aliyun',
  4: 'iflytek',
  5: 'bytedance',
  6: 'stepfun',
  7: 'google',
  8: 'openai',
  9: 'anthropic',
  10: 'moonshot',
};

function getVendorLogo(vendorId: number): string {
  const name = vendorIdToLogo[vendorId];
  if (!name) return '';
  const key = Object.keys(vendorLogoModules).find((k) =>
    k.endsWith(`/${name}.svg`),
  );
  return key ? (vendorLogoModules[key] ?? '') : '';
}

// 筛选状态
const selectedVendorId = ref<null | number>(null);
const selectedInput = ref<Modality | null>(null);
const selectedOutput = ref<Modality | null>(null);
const selectedCategory = ref<null | TokenModelCategory>(null);
const searchQuery = ref('');
const currentPage = ref(1);
const pageSize = 12;

// 筛选选项（与侧栏分类一致的样式）
const inputOptions: Modality[] = ['text', 'image', 'video', 'audio'];
const outputOptions: Modality[] = ['text', 'image', 'video', 'audio'];
const categoryOptions = (
  Object.keys(MODEL_CATEGORY_LABELS) as TokenModelCategory[]
).toSorted();

const filteredModels = computed(() => {
  let result: TokenModel[] = [...TOKEN_MODELS];

  // 厂商筛选
  if (selectedVendorId.value !== null) {
    result = result.filter((m) => m.vendorId === selectedVendorId.value);
  }

  // 输入格式筛选
  if (selectedInput.value !== null) {
    const input = selectedInput.value;
    result = result.filter((m) => m.inputModality.includes(input));
  }

  // 输出格式筛选
  if (selectedOutput.value !== null) {
    const output = selectedOutput.value;
    result = result.filter((m) => m.outputModality.includes(output));
  }

  // 模型类型筛选
  if (selectedCategory.value !== null) {
    result = result.filter((m) => m.category === selectedCategory.value);
  }

  // 搜索筛选
  const query = searchQuery.value.trim().toLowerCase();
  if (query) {
    result = result.filter(
      (m) =>
        m.modelName.toLowerCase().includes(query) ||
        m.displayName.toLowerCase().includes(query) ||
        m.vendorName.toLowerCase().includes(query) ||
        m.description.toLowerCase().includes(query),
    );
  }

  return result;
});

const pagedModels = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredModels.value.slice(start, start + pageSize);
});

const totalCount = computed(() => filteredModels.value.length);

function getModalityLabel(modalities: Modality[]): string {
  return modalities.map((m) => MODALITY_LABELS[m]).join('、');
}

function getCategoryLabel(category: TokenModelCategory): string {
  return MODEL_CATEGORY_LABELS[category];
}

function formatPrice(price: number): string {
  return `¥${price}`;
}

function formatTokenCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return String(count);
}

function handleVendorClick(vendorId: null | number) {
  selectedVendorId.value =
    selectedVendorId.value === vendorId ? null : vendorId;
  currentPage.value = 1;
}

function handleInputClick(modality: Modality) {
  selectedInput.value = selectedInput.value === modality ? null : modality;
  currentPage.value = 1;
}

function handleOutputClick(modality: Modality) {
  selectedOutput.value = selectedOutput.value === modality ? null : modality;
  currentPage.value = 1;
}

function handleCategoryClick(category: TokenModelCategory) {
  selectedCategory.value =
    selectedCategory.value === category ? null : category;
  currentPage.value = 1;
}

function handleSearch(value: string) {
  searchQuery.value = value;
  currentPage.value = 1;
}

function handleClearFilter() {
  selectedVendorId.value = null;
  selectedInput.value = null;
  selectedOutput.value = null;
  selectedCategory.value = null;
  searchQuery.value = '';
  currentPage.value = 1;
}

function handlePageChange(page: number) {
  currentPage.value = page;
}

// 详情抽屉
const drawerOpen = ref(false);
const selectedModel = ref<null | TokenModel>(null);

function openDetail(model: TokenModel) {
  selectedModel.value = model;
  drawerOpen.value = true;
}

function closeDrawer() {
  drawerOpen.value = false;
  selectedModel.value = null;
}

// 模型信息描述行（与算力市场 desc-table 一致）
const productInfoRows = computed(() => {
  const m = selectedModel.value;
  if (!m) return [];
  return [
    [
      { label: '模型名称', value: m.displayName },
      { label: '模型ID', value: m.modelName },
    ],
    [
      { label: '所属厂商', value: m.vendorName },
      { label: '模型类型', value: getCategoryLabel(m.category) },
    ],
    [
      { label: '输入格式', value: getModalityLabel(m.inputModality) },
      { label: '输出格式', value: getModalityLabel(m.outputModality) },
    ],
    [
      { label: '上下文长度', value: `${formatTokenCount(m.contextLength)}` },
      {
        label: '最大输出',
        value:
          m.maxOutputTokens > 0 ? formatTokenCount(m.maxOutputTokens) : '-',
      },
    ],
    [{ label: '上线日期', value: m.releaseDate }],
  ];
});

// 定价信息描述行
const billingInfoRows = computed(() => {
  const m = selectedModel.value;
  if (!m) return [];
  return [
    [
      { label: '输入价格', value: `${formatPrice(m.inputPrice)}/M Tokens` },
      { label: '输出价格', value: `${formatPrice(m.outputPrice)}/M Tokens` },
    ],
    [
      { label: '计费方式', value: '按量计费' },
      { label: '计费单位', value: '百万 Tokens (M)' },
    ],
  ];
});

// 已选筛选标签
const activeFilterTags = computed(() => {
  const tags: Array<{ key: string; label: string }> = [];
  if (selectedVendorId.value !== null) {
    const v = TOKEN_VENDORS.find((x) => x.id === selectedVendorId.value);
    if (v) tags.push({ key: 'vendor', label: v.name });
  }
  if (selectedInput.value !== null) {
    tags.push({
      key: 'input',
      label: `输入：${MODALITY_LABELS[selectedInput.value]}`,
    });
  }
  if (selectedOutput.value !== null) {
    tags.push({
      key: 'output',
      label: `输出：${MODALITY_LABELS[selectedOutput.value]}`,
    });
  }
  if (selectedCategory.value !== null) {
    tags.push({
      key: 'category',
      label: MODEL_CATEGORY_LABELS[selectedCategory.value],
    });
  }
  return tags;
});

function removeFilterTag(key: string) {
  switch (key) {
    case 'category': {
      selectedCategory.value = null;
      // No default
      break;
    }
    case 'input': {
      selectedInput.value = null;
      break;
    }
    case 'output': {
      selectedOutput.value = null;
      break;
    }
    case 'vendor': {
      selectedVendorId.value = null;
      break;
    }
  }
  currentPage.value = 1;
}
</script>

<template>
  <div class="token-market-page">
    <div class="page-body">
      <!-- 左侧分类栏 -->
      <aside class="page-sidebar">
        <div class="sidebar-title">模型筛选</div>

        <!-- 模型厂商 -->
        <div class="filter-group">
          <div class="filter-group-title">模型厂商</div>
          <div class="sub-tag-wrap">
            <span
              v-for="vendor in TOKEN_VENDORS"
              :key="vendor.id"
              class="sub-tag"
              :class="{ active: selectedVendorId === vendor.id }"
              @click="handleVendorClick(vendor.id)"
            >
              {{ vendor.name }}
            </span>
          </div>
        </div>

        <!-- 模型类型 -->
        <div class="filter-group">
          <div class="filter-group-title">模型类型</div>
          <div class="sub-tag-wrap">
            <span
              v-for="cat in categoryOptions"
              :key="cat"
              class="sub-tag"
              :class="{ active: selectedCategory === cat }"
              @click="handleCategoryClick(cat)"
            >
              {{ getCategoryLabel(cat) }}
            </span>
          </div>
        </div>

        <!-- 输入格式 -->
        <div class="filter-group">
          <div class="filter-group-title">输入格式</div>
          <div class="sub-tag-wrap">
            <span
              v-for="opt in inputOptions"
              :key="opt"
              class="sub-tag"
              :class="{ active: selectedInput === opt }"
              @click="handleInputClick(opt)"
            >
              {{ MODALITY_LABELS[opt] }}
            </span>
          </div>
        </div>

        <!-- 输出格式 -->
        <div class="filter-group">
          <div class="filter-group-title">输出格式</div>
          <div class="sub-tag-wrap">
            <span
              v-for="opt in outputOptions"
              :key="opt"
              class="sub-tag"
              :class="{ active: selectedOutput === opt }"
              @click="handleOutputClick(opt)"
            >
              {{ MODALITY_LABELS[opt] }}
            </span>
          </div>
        </div>
      </aside>

      <!-- 右侧内容区 -->
      <main class="page-content">
        <div class="content-toolbar">
          <Input
            :value="searchQuery"
            placeholder="搜索模型名称、厂商或描述..."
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

        <div v-if="activeFilterTags.length > 0" class="filter-tags-bar">
          <Tag
            v-for="tag in activeFilterTags"
            :key="tag.key"
            closable
            color="blue"
            @close="removeFilterTag(tag.key)"
          >
            {{ tag.label }}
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
            <!-- 头部：厂商 Logo + 模型名 + 标签 + 计费标识 -->
            <div class="card-head">
              <div class="card-logo">
                <img
                  :src="getVendorLogo(model.vendorId)"
                  :alt="model.vendorName"
                  class="card-logo-img"
                />
              </div>
              <div class="card-head-info">
                <h3 class="card-name">{{ model.displayName }}</h3>
                <div class="card-tags">
                  <Tag class="card-tag card-tag--task" color="blue">
                    {{ getCategoryLabel(model.category) }}
                  </Tag>
                  <Tag class="card-tag card-tag--sub">
                    {{ getModalityLabel(model.inputModality) }} →
                    {{ getModalityLabel(model.outputModality) }}
                  </Tag>
                </div>
              </div>
            </div>

            <!-- 描述 -->
            <p class="card-desc">{{ model.description }}</p>

            <!-- 元信息 -->
            <div class="card-meta">
              <span v-if="model.contextLength > 0" class="meta-item">
                <IconCpu class="meta-icon" />
                {{ formatTokenCount(model.contextLength) }} 上下文
              </span>
              <span v-if="model.maxOutputTokens > 0" class="meta-item">
                <IconLayers class="meta-icon" />
                {{ formatTokenCount(model.maxOutputTokens) }} 输出
              </span>
              <span class="meta-item">
                <IconCalendar class="meta-icon" />
                {{ model.releaseDate }}
              </span>
            </div>

            <!-- 底部价格区 -->
            <div class="card-price">
              <div class="price-col">
                <span class="price-label">输入</span>
                <span class="price-amount">
                  <span class="price-symbol">¥</span
                  >{{ formatPrice(model.inputPrice).replace('¥', '') }}
                </span>
                <span class="price-unit">/M</span>
              </div>
              <div class="price-divider"></div>
              <div class="price-col">
                <span class="price-label">输出</span>
                <span class="price-amount">
                  <span class="price-symbol">¥</span
                  >{{ formatPrice(model.outputPrice).replace('¥', '') }}
                </span>
                <span class="price-unit">/M</span>
              </div>
              <span class="card-detail-arrow">
                <IconArrowRight class="card-detail-icon" />
              </span>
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

    <!-- 模型详情抽屉 -->
    <Drawer
      :open="drawerOpen"
      :width="680"
      title="模型详情"
      placement="right"
      @close="closeDrawer"
    >
      <template v-if="selectedModel">
        <!-- 模型信息 -->
        <h2 class="section-title">模型信息</h2>
        <div class="desc-table">
          <div v-for="(row, i) in productInfoRows" :key="i" class="desc-row">
            <div v-for="cell in row" :key="cell.label" class="desc-cell">
              <span class="desc-label">{{ cell.label }}</span>
              <span class="desc-value">{{ cell.value }}</span>
            </div>
          </div>
        </div>

        <!-- API 端点 -->
        <h2 class="section-title section-title--mt">API 端点</h2>
        <div class="endpoint-list">
          <div
            v-for="endpoint in selectedModel.supportedEndpoints"
            :key="endpoint"
            class="endpoint-item"
          >
            <IconCode class="endpoint-icon" />
            <span class="endpoint-path">/v1/{{ endpoint }}</span>
            <span class="endpoint-method">POST</span>
          </div>
        </div>

        <!-- 定价信息 -->
        <h2 class="section-title section-title--mt">定价信息</h2>
        <div class="desc-table">
          <div v-for="(row, i) in billingInfoRows" :key="i" class="desc-row">
            <div v-for="cell in row" :key="cell.label" class="desc-cell">
              <span class="desc-label">{{ cell.label }}</span>
              <span class="desc-value">{{ cell.value }}</span>
            </div>
          </div>
        </div>
      </template>
    </Drawer>
  </div>
</template>

<style scoped>
.token-market-page {
  padding: 20px 24px;
  background: #f5f7fa;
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

/* 筛选分组 */
.filter-group {
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid #f5f5f5;
}

.filter-group:last-child {
  margin-bottom: 0;
  border-bottom: none;
}

.filter-group-title {
  padding: 0 12px;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #8c8c8c;
}

.sub-tag-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 12px;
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
  border-color: #91caff;
  box-shadow: 0 6px 20px rgb(22 119 255 / 10%);
  transform: translateY(-2px);
}

/* 卡片头部：厂商 Logo + 名称 + 计费标识 */
.card-head {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 12px;
}

.card-logo {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  overflow: hidden;
  background: #f5f7fa;
  border-radius: 10px;
}

.card-logo-img {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.card-head-info {
  flex: 1;
  min-width: 0;
}

.card-name {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 1;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
  color: #1a1a2e;
  word-break: break-all;
  -webkit-box-orient: vertical;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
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
  margin: 0 0 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 2;
  font-size: 13px;
  line-height: 1.7;
  color: #8c8c8c;
  -webkit-box-orient: vertical;
}

/* 元信息行 */
.card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 14px;
  border-top: 1px solid #f5f5f5;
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
  color: #a0a0a0;
}

/* 卡片价格区 */
.card-price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  margin-top: 8px;
}

.price-col {
  display: flex;
  flex: 1;
  gap: 4px;
  align-items: baseline;
}

.price-divider {
  flex-shrink: 0;
  width: 24px;
}

.price-label {
  font-size: 12px;
  color: #bfbfbf;
}

.price-amount {
  font-size: 19px;
  font-weight: 600;
  line-height: 1;
  color: #1677ff;
}

.price-symbol {
  margin-right: 1px;
  font-size: 12px;
  font-weight: 600;
  color: #1677ff;
}

.price-unit {
  font-size: 11px;
  color: #bfbfbf;
}

/* 卡片详情箭头：默认半透，hover 高亮并右移 */
.card-detail-arrow {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  color: #d9d9d9;
  transition: all 0.25s;
}

.card-detail-icon {
  font-size: 16px;
}

.model-card:hover .card-detail-arrow {
  color: #1677ff;
  transform: translateX(2px);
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

/* ========== 抽屉内样式 ========== */
.section-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.section-title--mt {
  margin-top: 24px;
}

/* 描述列表表格 */
.desc-table {
  overflow: hidden;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
}

.desc-row {
  display: flex;
  border-bottom: 1px solid #f0f0f0;
}

.desc-row:last-child {
  border-bottom: none;
}

.desc-cell {
  display: flex;
  flex: 1;
  align-items: center;
  min-height: 40px;
  padding: 0 12px;
  border-right: 1px solid #f0f0f0;
}

.desc-cell:last-child {
  border-right: none;
}

.desc-label {
  flex-shrink: 0;
  width: 88px;
  font-size: 13px;
  color: #999;
}

.desc-value {
  font-size: 13px;
  font-weight: 500;
  color: #333;
}

/* API 端点列表 */
.endpoint-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.endpoint-item {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 10px 12px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
}

.endpoint-icon {
  flex-shrink: 0;
  font-size: 14px;
  color: #8c8c8c;
}

.endpoint-path {
  flex: 1;
  font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 13px;
  color: #333;
}

.endpoint-method {
  padding: 2px 10px;
  font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 11px;
  color: #1677ff;
  background: #e6f4ff;
  border-radius: 12px;
}
</style>
