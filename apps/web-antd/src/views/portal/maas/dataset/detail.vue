<script lang="ts" setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { createIconifyIcon } from '@vben/icons';

import {
  Button,
  Divider,
  Input,
  Select,
  Table,
  Tabs,
  Tag,
} from 'ant-design-vue';

import { DATASET_PRODUCTS } from '#/mock/portal/maas-dataset';

const IconArrowLeft = createIconifyIcon('lucide:arrow-left');
const IconDownload = createIconifyIcon('lucide:download');
const IconCalendar = createIconifyIcon('lucide:calendar');
const IconFile = createIconifyIcon('lucide:file');
const IconHardDrive = createIconifyIcon('lucide:hard-drive');
const IconUser = createIconifyIcon('lucide:user');
const IconSend = createIconifyIcon('lucide:send');
const IconThumbsUp = createIconifyIcon('lucide:thumbs-up');
const IconHeart = createIconifyIcon('lucide:heart');
const IconLink = createIconifyIcon('lucide:link');
const IconFileText = createIconifyIcon('lucide:file-text');
const IconChevronRight = createIconifyIcon('lucide:chevron-right');

const route = useRoute();
const router = useRouter();

const datasetId = computed(() => route.params.id as string);
const dataset = computed(() =>
  DATASET_PRODUCTS.find((d) => d.id === datasetId.value),
);

const activeTab = ref('intro');
const commentInput = ref('');
const selectedSubSet = ref<string | undefined>(undefined);
const selectedSplit = ref<string | undefined>(undefined);
const isLiked = ref(false);

function goBack() {
  router.push('/portal/maas/dataset');
}

function formatDownloads(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}m`;
  }
  if (count >= 10_000) {
    return `${(count / 10_000).toFixed(1)}万`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return String(count);
}

function toggleLike() {
  isLiked.value = !isLiked.value;
}

// 从 introContent 中提取目录导航
interface TocItem {
  id: string;
  text: string;
  level: number;
}

const tocItems = computed<TocItem[]>(() => {
  if (!dataset.value?.introContent) return [];
  const regex = /<h([2-3])[^>]*>(.*?)<\/h[2-3]>/g;
  const items: TocItem[] = [];
  let match: null | RegExpExecArray;
  while ((match = regex.exec(dataset.value.introContent)) !== null) {
    const level = Number.parseInt(match[1] ?? '2', 10);
    const text = (match[2] ?? '').replaceAll(/<[^>]+>/g, '').trim();
    const id = text.toLowerCase().replaceAll(/[^a-z0-9一-鿿]+/g, '-');
    items.push({ id, text, level });
  }
  return items;
});

// 数据集文件列表表格列
const fileColumns = [
  { title: '文件名', dataIndex: 'name', key: 'name' },
  { title: '大小', dataIndex: 'size', key: 'size', width: 120 },
  {
    title: '提交信息',
    dataIndex: 'commitMessage',
    key: 'commitMessage',
    width: 240,
    ellipsis: true,
  },
  { title: '更新时间', dataIndex: 'updateDate', key: 'updateDate', width: 120 },
  { title: '操作', key: 'action', width: 80 },
];

// 数据预览列（动态生成，带类型标注）
const previewColumns = computed(() => {
  if (!dataset.value?.previewColumns) return [];
  return dataset.value.previewColumns.map((col) => ({
    title: `${col.name} (${col.type})`,
    dataIndex: col.key,
    key: col.key,
    ellipsis: true,
    width: col.type === 'text' ? 300 : undefined,
  }));
});
</script>

<template>
  <div class="dataset-detail-page">
    <!-- 返回按钮 -->
    <div class="detail-back" @click="goBack">
      <IconArrowLeft class="back-icon" />
      <span>返回数据集列表</span>
    </div>

    <template v-if="dataset">
      <!-- 头部信息 -->
      <div class="detail-card">
        <div class="detail-header">
          <!-- 第一行：名称 + 路径 + 点赞 -->
          <div class="header-title-row">
            <div class="header-title-left">
              <h1 class="detail-title">{{ dataset.name }}</h1>
              <span
                v-if="dataset.fullPath && dataset.fullPath !== dataset.name"
                class="title-path"
                >{{ dataset.fullPath }}</span
              >
            </div>
            <Button
              :type="isLiked ? 'primary' : 'default'"
              size="small"
              @click="toggleLike"
            >
              <IconHeart
                class="btn-icon-sm"
                :style="{ color: isLiked ? '#fff' : '#ff4d4f' }"
              />
              {{ dataset.likes ? formatDownloads(dataset.likes) : '喜欢' }}
            </Button>
          </div>
          <!-- 第二行：标签 -->
          <div class="header-tags">
            <Tag color="blue">
              <IconDownload class="tag-icon" />开源协议：{{ dataset.license }}
            </Tag>
            <Tag v-for="tag in dataset.tags || []" :key="tag">{{ tag }}</Tag>
          </div>
          <!-- 第三行：统计 + 操作按钮 -->
          <div class="header-bottom-row">
            <div class="header-stats">
              <span class="header-stat">
                <IconUser class="header-stat-icon" />
                @{{ dataset.organization }} 提供
              </span>
              <span class="header-stat-divider">|</span>
              <span class="header-stat">
                <IconDownload class="header-stat-icon" />
                {{ formatDownloads(dataset.downloads) }} 下载
              </span>
              <span class="header-stat-divider">|</span>
              <span class="header-stat">
                <IconHardDrive class="header-stat-icon" />
                {{ dataset.size }}
              </span>
              <span class="header-stat-divider">|</span>
              <span class="header-stat">
                <IconCalendar class="header-stat-icon" />
                {{ dataset.updateDate }} 更新
              </span>
            </div>
            <div class="header-actions">
              <Button type="primary">
                <IconDownload class="btn-icon" />
                下载数据集
              </Button>
            </div>
          </div>
        </div>
      </div>

      <!-- 子Tab -->
      <div class="detail-card">
        <Tabs v-model:active-key="activeTab" class="detail-tabs">
          <!-- 数据集介绍 -->
          <Tabs.TabPane key="intro" tab="数据集介绍">
            <div class="intro-layout">
              <div class="intro-main">
                <!-- 目录导航 -->
                <div v-if="tocItems.length > 0" class="toc-nav">
                  <div class="toc-title">目录</div>
                  <div
                    v-for="item in tocItems"
                    :key="item.id"
                    class="toc-item"
                    :class="[`toc-level-${item.level}`]"
                  >
                    <IconChevronRight class="toc-icon" />
                    <a :href="`#${item.id}`" class="toc-link">{{
                      item.text
                    }}</a>
                  </div>
                </div>
                <div
                  v-if="dataset.introContent"
                  class="intro-content"
                  v-html="dataset.introContent"
                ></div>
                <div v-else class="intro-placeholder">
                  <p>暂无数据集介绍内容</p>
                </div>
              </div>
              <aside class="intro-sidebar">
                <!-- 作者卡片 -->
                <div class="author-card">
                  <div class="author-header">作者</div>
                  <div class="author-info">
                    <IconUser class="author-icon" />
                    <span class="author-name">{{ dataset.organization }}</span>
                  </div>
                  <div class="author-stats">
                    <span>{{ dataset.fileCount }} 个文件</span>
                    <span>{{ dataset.size }}</span>
                  </div>
                </div>

                <!-- 相关模型 -->
                <div
                  v-if="
                    dataset.relatedModels && dataset.relatedModels.length > 0
                  "
                  class="sidebar-section"
                >
                  <div class="sidebar-section-title">
                    相关模型
                    <span class="sidebar-count">{{
                      dataset.relatedModels.length
                    }}</span>
                  </div>
                  <div
                    v-for="model in dataset.relatedModels"
                    :key="model.name"
                    class="related-item"
                  >
                    <div class="related-item-name">
                      <IconLink class="related-icon" />
                      {{ model.name }}
                    </div>
                    <div class="related-item-meta">
                      <span>{{ model.date }}</span>
                      <span>{{ model.downloads }} 下载</span>
                      <span>{{ model.comments }} 评论</span>
                    </div>
                  </div>
                </div>

                <!-- 相关论文 -->
                <div
                  v-if="
                    dataset.relatedPapers && dataset.relatedPapers.length > 0
                  "
                  class="sidebar-section"
                >
                  <div class="sidebar-section-title">
                    相关论文
                    <span class="sidebar-count">{{
                      dataset.relatedPapers.length
                    }}</span>
                  </div>
                  <div
                    v-for="paper in dataset.relatedPapers"
                    :key="paper.arxivId"
                    class="related-item"
                  >
                    <div class="related-item-name">
                      <IconFileText class="related-icon" />
                      {{ paper.title }}
                    </div>
                    <div class="related-item-meta">
                      <span>arxiv:{{ paper.arxivId }}</span>
                      <span>{{ paper.date }}</span>
                      <span>{{ paper.downloads }} 下载</span>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </Tabs.TabPane>

          <!-- 数据预览 -->
          <Tabs.TabPane key="preview" tab="数据预览">
            <div class="preview-section">
              <!-- 筛选栏 -->
              <div class="preview-filters">
                <div class="filter-item">
                  <span class="filter-label">子数据集：</span>
                  <Select
                    v-if="dataset.subSets && dataset.subSets.length > 0"
                    v-model:value="selectedSubSet"
                    :options="
                      dataset.subSets.map((s: string) => ({
                        value: s,
                        label: s,
                      }))
                    "
                    placeholder="选择子数据集"
                    style="width: 180px"
                    size="small"
                    allow-clear
                  />
                  <span v-else class="filter-empty">default</span>
                </div>
                <div class="filter-item">
                  <span class="filter-label">用途：</span>
                  <Select
                    v-if="dataset.splits && dataset.splits.length > 0"
                    v-model:value="selectedSplit"
                    :options="
                      dataset.splits.map((s: string) => ({
                        value: s,
                        label: s,
                      }))
                    "
                    placeholder="选择用途"
                    style="width: 140px"
                    size="small"
                    allow-clear
                  />
                  <span v-else class="filter-empty">train</span>
                </div>
                <Button size="small">
                  <IconDownload class="btn-icon-sm" />
                  下载示例文件
                </Button>
              </div>

              <div class="preview-header">
                <h3>数据预览</h3>
                <span class="preview-hint">仅展示前 10 行数据</span>
              </div>
              <Table
                v-if="dataset.previewData && dataset.previewData.length > 0"
                :columns="previewColumns"
                :data-source="dataset.previewData"
                :pagination="false"
                :scroll="{ x: 'max-content' }"
                size="middle"
                row-key="id"
                bordered
              />
              <div v-else class="preview-empty">
                <p>暂无数据预览</p>
              </div>
            </div>
          </Tabs.TabPane>

          <!-- 数据集文件 -->
          <Tabs.TabPane key="files" tab="数据集文件">
            <div class="files-section">
              <div class="files-header">
                <h3>数据集文件</h3>
                <span class="files-count"
                  >{{
                    dataset.datasetFiles ? dataset.datasetFiles.length : 0
                  }}
                  个文件</span
                >
              </div>
              <Table
                v-if="dataset.datasetFiles && dataset.datasetFiles.length > 0"
                :columns="fileColumns"
                :data-source="dataset.datasetFiles"
                :pagination="false"
                size="middle"
                row-key="name"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'name'">
                    <span class="file-name">
                      <IconFile class="file-icon" />
                      {{ record.name }}
                    </span>
                  </template>
                  <template v-if="column.key === 'commitMessage'">
                    <span class="commit-message">{{
                      record.commitMessage || '-'
                    }}</span>
                  </template>
                  <template v-if="column.key === 'action'">
                    <Button type="link" size="small">
                      <IconDownload class="btn-icon-sm" />
                      下载
                    </Button>
                  </template>
                </template>
              </Table>
              <div v-else class="files-empty">
                <p>暂无文件信息</p>
              </div>
            </div>
          </Tabs.TabPane>

          <!-- 交流反馈 -->
          <Tabs.TabPane key="feedback" tab="交流反馈">
            <div class="feedback-section">
              <!-- 发表评论 -->
              <div class="comment-input-area">
                <Input
                  v-model:value="commentInput"
                  placeholder="发表您的看法..."
                  class="comment-input"
                />
                <Button type="primary" :disabled="!commentInput.trim()">
                  <IconSend class="btn-icon" />
                  发表
                </Button>
              </div>

              <Divider />

              <!-- 评论列表 -->
              <div
                v-if="dataset.comments && dataset.comments.length > 0"
                class="comment-list"
              >
                <div
                  v-for="comment in dataset.comments"
                  :key="comment.id"
                  class="comment-item"
                >
                  <div class="comment-header">
                    <div class="comment-user">
                      <IconUser class="comment-user-icon" />
                      <span class="comment-username">{{ comment.user }}</span>
                    </div>
                    <span class="comment-date">{{ comment.date }}</span>
                  </div>
                  <p class="comment-content">{{ comment.content }}</p>
                  <div class="comment-actions">
                    <span class="comment-like">
                      <IconThumbsUp class="like-icon" />
                      {{ comment.likes }}
                    </span>
                  </div>
                </div>
              </div>
              <div v-else class="feedback-empty">
                <p>暂无评论，快来发表第一条评论吧</p>
              </div>
            </div>
          </Tabs.TabPane>
        </Tabs>
      </div>
    </template>

    <!-- 未找到 -->
    <div v-else class="detail-not-found">
      <p>未找到该数据集</p>
      <Button type="primary" @click="goBack">返回数据集列表</Button>
    </div>
  </div>
</template>

<style scoped>
.dataset-detail-page {
  padding: 20px 24px;
  background: #f5f7fa;
}

.detail-card {
  padding: 24px;
  margin-bottom: 16px;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.detail-back {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  padding: 8px 16px;
  margin-bottom: 20px;
  font-size: 14px;
  color: #1677ff;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
}

.detail-back:hover {
  background: #f0f5ff;
}

.back-icon {
  font-size: 16px;
}

/* 头部 */
.detail-header {
  margin-bottom: 0;
}

.header-title-row {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.header-title-left {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: baseline;
}

.detail-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
}

.title-path {
  font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 14px;
  color: #8c8c8c;
}

.btn-icon-sm {
  margin-right: 3px;
  font-size: 13px;
  vertical-align: -1px;
}

.header-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.tag-icon {
  margin-right: 2px;
  font-size: 12px;
  vertical-align: -1px;
}

.header-bottom-row {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.header-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.header-stat {
  display: flex;
  gap: 4px;
  align-items: center;
  font-size: 14px;
  color: #555;
}

.header-stat-icon {
  font-size: 14px;
  color: #8c8c8c;
}

.header-stat-divider {
  color: #d9d9d9;
}

.header-actions {
  flex-shrink: 0;
}

.btn-icon {
  margin-right: 4px;
  font-size: 15px;
}

/* Tab */
.detail-tabs {
  margin-top: 4px;
}

/* ===== 介绍Tab ===== */
.intro-layout {
  display: flex;
  gap: 24px;
}

.intro-main {
  flex: 1;
  min-width: 0;
}

.intro-sidebar {
  flex-shrink: 0;
  width: 240px;
}

/* 目录导航 */
.toc-nav {
  padding: 12px 16px;
  margin-bottom: 16px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.toc-title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a2e;
}

.toc-item {
  display: flex;
  gap: 4px;
  align-items: center;
  padding: 4px 0;
}

.toc-item.toc-level-3 {
  padding-left: 16px;
}

.toc-icon {
  flex-shrink: 0;
  font-size: 12px;
  color: #d9d9d9;
}

.toc-link {
  font-size: 13px;
  color: #555;
  text-decoration: none;
  transition: color 0.2s;
}

.toc-link:hover {
  color: #1677ff;
}

/* 作者卡片 */
.author-card {
  padding: 16px;
  margin-bottom: 16px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.author-header {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a2e;
}

.author-info {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}

.author-icon {
  font-size: 24px;
  color: #1677ff;
}

.author-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.author-stats {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #8c8c8c;
}

/* 侧边栏分区 */
.sidebar-section {
  padding: 16px;
  margin-bottom: 16px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.sidebar-section-title {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a2e;
}

.sidebar-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  font-size: 12px;
  color: #8c8c8c;
  background: #f0f0f0;
  border-radius: 10px;
}

.related-item {
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.related-item:last-child {
  border-bottom: none;
}

.related-item-name {
  display: flex;
  gap: 6px;
  align-items: center;
  margin-bottom: 4px;
  font-size: 13px;
  color: #1677ff;
  cursor: pointer;
}

.related-item-name:hover {
  color: #4096ff;
}

.related-icon {
  flex-shrink: 0;
  font-size: 13px;
}

.related-item-meta {
  display: flex;
  gap: 8px;
  padding-left: 19px;
  font-size: 12px;
  color: #8c8c8c;
}

/* 介绍内容 */
.intro-content {
  font-size: 14px;
  line-height: 1.8;
  color: #333;
}

.intro-content :deep(h1) {
  padding-bottom: 8px;
  margin: 24px 0 12px;
  font-size: 22px;
  font-weight: 700;
  color: #1a1a2e;
  border-bottom: 1px solid #f0f0f0;
}

.intro-content :deep(h2) {
  margin: 20px 0 10px;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a2e;
}

.intro-content :deep(h3) {
  margin: 16px 0 8px;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.intro-content :deep(p) {
  margin: 8px 0;
}

.intro-content :deep(ul),
.intro-content :deep(ol) {
  padding-left: 24px;
  margin: 8px 0;
}

.intro-content :deep(li) {
  margin: 4px 0;
}

.intro-content :deep(strong) {
  font-weight: 600;
  color: #1a1a2e;
}

.intro-content :deep(pre) {
  padding: 16px;
  margin: 12px 0;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.6;
  color: #cdd6f4;
  background: #1e1e2e;
  border-radius: 8px;
}

.intro-content :deep(code) {
  font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 13px;
}

.intro-content :deep(:not(pre) > code) {
  padding: 2px 6px;
  color: #d46b08;
  background: #f5f5f5;
  border-radius: 4px;
}

.intro-content :deep(table) {
  width: 100%;
  margin: 12px 0;
  font-size: 13px;
  border-collapse: collapse;
}

.intro-content :deep(th),
.intro-content :deep(td) {
  padding: 8px 12px;
  text-align: left;
  border: 1px solid #f0f0f0;
}

.intro-content :deep(th) {
  font-weight: 600;
  color: #1a1a2e;
  background: #fafafa;
}

.intro-content :deep(a) {
  color: #1677ff;
  text-decoration: none;
}

.intro-content :deep(a:hover) {
  text-decoration: underline;
}

.intro-content :deep(blockquote) {
  padding: 8px 16px;
  margin: 12px 0;
  color: #555;
  background: #f0f5ff;
  border-left: 4px solid #1677ff;
}

.intro-placeholder {
  padding: 48px 0;
  font-size: 14px;
  color: #8c8c8c;
  text-align: center;
}

/* ===== 数据预览Tab ===== */
.preview-section {
  padding: 8px 0;
}

.preview-filters {
  display: flex;
  gap: 16px;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 16px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.filter-item {
  display: flex;
  gap: 6px;
  align-items: center;
}

.filter-label {
  font-size: 13px;
  color: #555;
  white-space: nowrap;
}

.filter-empty {
  font-size: 13px;
  color: #8c8c8c;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.preview-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.preview-hint {
  font-size: 13px;
  color: #8c8c8c;
}

.preview-empty {
  padding: 48px 0;
  font-size: 14px;
  color: #8c8c8c;
  text-align: center;
}

/* ===== 文件列表Tab ===== */
.files-section {
  padding: 8px 0;
}

.files-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.files-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.files-count {
  font-size: 13px;
  color: #8c8c8c;
}

.file-name {
  display: flex;
  gap: 6px;
  align-items: center;
  font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 13px;
}

.file-icon {
  font-size: 14px;
  color: #8c8c8c;
}

.commit-message {
  font-size: 12px;
  color: #8c8c8c;
}

.files-empty {
  padding: 48px 0;
  font-size: 14px;
  color: #8c8c8c;
  text-align: center;
}

/* ===== 交流反馈Tab ===== */
.feedback-section {
  padding: 8px 0;
}

.comment-input-area {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.comment-input {
  flex: 1;
}

.comment-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment-item {
  padding: 16px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.comment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.comment-user {
  display: flex;
  gap: 8px;
  align-items: center;
}

.comment-user-icon {
  font-size: 20px;
  color: #1677ff;
}

.comment-username {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a2e;
}

.comment-date {
  font-size: 12px;
  color: #8c8c8c;
}

.comment-content {
  margin: 0 0 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #333;
}

.comment-actions {
  display: flex;
  gap: 16px;
}

.comment-like {
  display: flex;
  gap: 4px;
  align-items: center;
  font-size: 13px;
  color: #8c8c8c;
  cursor: pointer;
}

.comment-like:hover {
  color: #1677ff;
}

.like-icon {
  font-size: 14px;
}

.feedback-empty {
  padding: 48px 0;
  font-size: 14px;
  color: #8c8c8c;
  text-align: center;
}

/* 未找到 */
.detail-not-found {
  padding: 80px 0;
  color: #8c8c8c;
  text-align: center;
}

.detail-not-found p {
  margin: 0 0 16px;
  font-size: 16px;
}

@media (max-width: 768px) {
  .intro-layout {
    flex-direction: column;
  }

  .intro-sidebar {
    width: 100%;
  }
}
</style>
