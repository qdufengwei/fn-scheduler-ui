<script lang="ts" setup>
import { ref, computed, watch } from 'vue';

import {
  Tabs,
  Checkbox,
  Button,
  Tag,
  Pagination,
  Drawer,
  Radio,
  InputNumber,
  Divider,
} from 'ant-design-vue';
import { createIconifyIcon } from '@vben/icons';
import { useRoute } from 'vue-router';
import type { ContainerProduct } from '#/mock/portal/market';

import {
  CONTAINER_PRODUCTS,
  BARE_METAL_PRODUCTS,
  CONTAINER_FILTER_OPTIONS,
  BARE_METAL_FILTER_OPTIONS,
} from '#/mock/portal/market';

const IconGpu = createIconifyIcon('lucide:cpu');
const IconMemory = createIconifyIcon('lucide:memory-stick');
const IconDisk = createIconifyIcon('lucide:hard-drive');
const IconDriver = createIconifyIcon('lucide:settings-2');
const IconNet = createIconifyIcon('lucide:wifi');
const IconArch = createIconifyIcon('lucide:server');
const IconLink = createIconifyIcon('lucide:link-2');
const IconMapPin = createIconifyIcon('lucide:map-pin');
const IconRent = createIconifyIcon('lucide:calendar');
const IconServer = createIconifyIcon('lucide:server');
const IconBuy = createIconifyIcon('lucide:shopping-cart');
const IconSearch = createIconifyIcon('lucide:search');

const route = useRoute();

// === Tab 状态 ===
const activeTab = ref<'container' | 'bare-metal'>('container');

// 监听路由 query 参数切换 Tab（支持导航菜单跳转）
watch(
  () => route.query.tab,
  (tab) => {
    if (tab === 'bare-metal') {
      activeTab.value = 'bare-metal';
    } else if (tab === 'container') {
      activeTab.value = 'container';
    }
  },
  { immediate: true },
);

// === 容器筛选状态 ===
const containerFilters = ref({
  billingModes: [] as string[],
  zones: [] as string[],
  gpuModels: [] as string[],
  gpuModes: [] as string[],
  gpuCounts: [] as string[],
});

// === 裸金属筛选状态 ===
const bareMetalFilters = ref({
  billingModes: [] as string[],
  zones: [] as string[],
  gpuModels: [] as string[],
  gpuCounts: [] as string[],
  cpuModels: [] as string[],
  interconnectTypes: [] as string[],
});

// === 分页状态 ===
const containerPage = ref(1);
const containerPageSize = ref(9);
const bareMetalPage = ref(1);
const bareMetalPageSize = ref(9);

// === 容器筛选逻辑 ===
const filteredContainerProducts = computed(() => {
  return CONTAINER_PRODUCTS.filter((p) => {
    const f = containerFilters.value;
    if (
      f.billingModes.length > 0 &&
      !f.billingModes.some((m) => p.billingModes.includes(m as any))
    )
      return false;
    if (f.zones.length > 0 && !f.zones.includes(p.zone)) return false;
    if (f.gpuModels.length > 0 && !f.gpuModels.includes(p.gpuModel))
      return false;
    if (f.gpuModes.length > 0 && !f.gpuModes.includes(p.gpuMode)) return false;
    if (f.gpuCounts.length > 0 && !f.gpuCounts.includes(String(p.gpuCount)))
      return false;
    return true;
  });
});

const pagedContainerProducts = computed(() => {
  const start = (containerPage.value - 1) * containerPageSize.value;
  return filteredContainerProducts.value.slice(
    start,
    start + containerPageSize.value,
  );
});

// === 裸金属筛选逻辑 ===
const filteredBareMetalProducts = computed(() => {
  return BARE_METAL_PRODUCTS.filter((p) => {
    const f = bareMetalFilters.value;
    if (
      f.billingModes.length > 0 &&
      !f.billingModes.some((m) => p.billingModes.includes(m as any))
    )
      return false;
    if (f.zones.length > 0 && !f.zones.includes(p.zone)) return false;
    if (f.gpuModels.length > 0 && !f.gpuModels.includes(p.gpuModel))
      return false;
    if (f.gpuCounts.length > 0 && !f.gpuCounts.includes(String(p.gpuCount)))
      return false;
    if (f.cpuModels.length > 0 && !f.cpuModels.includes(p.cpuModel))
      return false;
    if (
      f.interconnectTypes.length > 0 &&
      !f.interconnectTypes.includes(p.interconnect)
    )
      return false;
    return true;
  });
});

const pagedBareMetalProducts = computed(() => {
  const start = (bareMetalPage.value - 1) * bareMetalPageSize.value;
  return filteredBareMetalProducts.value.slice(
    start,
    start + bareMetalPageSize.value,
  );
});

// === 详情弹窗 ===
const drawerOpen = ref(false);
const selectedProduct = ref<ContainerProduct | null>(null);
const selectedBillingMode = ref<'按量计费' | '包月' | '包年'>('按量计费');
const purchaseCardCount = ref(1);
const purchaseSetCount = ref(1);

function openContainerDetail(product: ContainerProduct) {
  selectedProduct.value = product;
  selectedBillingMode.value = '按量计费';
  purchaseCardCount.value = 1;
  purchaseSetCount.value = 1;
  drawerOpen.value = true;
}

function closeDrawer() {
  drawerOpen.value = false;
  selectedProduct.value = null;
}

const productInfoRows = computed(() => {
  const p = selectedProduct.value;
  if (!p) return [];
  return [
    [
      { label: '产品名称', value: p.productName },
      { label: '产品ID', value: p.id },
    ],
    [
      { label: '区域', value: p.zone },
      { label: 'GPU型号', value: p.gpuModel },
    ],
    [
      { label: 'GPU数量', value: String(p.gpuCount) },
      { label: '显存', value: p.gpuMemory },
    ],
    [
      { label: 'CPU', value: p.cpu },
      { label: '内存', value: p.memory },
    ],
    [
      { label: '系统盘', value: p.systemDisk },
      { label: '数据盘', value: p.dataDisk },
    ],
  ];
});

const billingInfoRows = computed(() => {
  const p = selectedProduct.value;
  if (!p) return [];
  return [
    [
      { label: 'GPU型号', value: p.gpuModel },
      { label: '区域', value: p.zone },
    ],
    [
      { label: 'GPU总数', value: String(purchaseCardCount.value) },
      { label: '总显存', value: p.gpuMemory },
    ],
    [
      { label: '总CPU', value: p.cpu },
      { label: '总内存', value: p.memory },
    ],
    [
      { label: '系统盘', value: p.systemDisk },
      { label: '数据盘', value: p.dataDisk },
    ],
  ];
});

const unitPrice = computed(() => {
  const p = selectedProduct.value;
  if (!p) return 0;
  if (selectedBillingMode.value === '按量计费') return p.hourlyPrice;
  if (selectedBillingMode.value === '包月') return p.monthlyPrice;
  return p.yearlyPrice;
});

const priceUnit = computed(() => {
  if (selectedBillingMode.value === '按量计费') return '/小时';
  if (selectedBillingMode.value === '包月') return '/月';
  return '/年';
});

const totalPrice = computed(() => {
  return unitPrice.value * purchaseSetCount.value;
});

// === 全选逻辑 ===
function handleContainerCheckAll(
  field: keyof typeof containerFilters.value,
  options: readonly string[],
  e: any,
) {
  const checked = e.target.checked;
  containerFilters.value[field] = checked ? [...options] : [];
}

function handleBareMetalCheckAll(
  field: keyof typeof bareMetalFilters.value,
  options: readonly string[],
  e: any,
) {
  const checked = e.target.checked;
  bareMetalFilters.value[field] = checked ? [...options] : [];
}

function isContainerAllChecked(
  field: keyof typeof containerFilters.value,
  options: readonly string[],
) {
  return (
    options.length > 0 &&
    containerFilters.value[field].length === options.length
  );
}

function isBareMetalAllChecked(
  field: keyof typeof bareMetalFilters.value,
  options: readonly string[],
) {
  return (
    options.length > 0 &&
    bareMetalFilters.value[field].length === options.length
  );
}
</script>

<template>
  <div class="market-page bg-[#f5f7fa] px-6 py-5">
    <!-- 类型 Tab -->
    <Tabs v-model:activeKey="activeTab" class="market-tabs mb-4">
      <Tabs.TabPane key="container" tab="容器" />
      <Tabs.TabPane key="bare-metal" tab="裸金属" />
    </Tabs>

    <!-- ========== 容器 Tab 内容 ========== -->
    <template v-if="activeTab === 'container'">
      <!-- 筛选区 -->
      <div class="mb-4 filter-card">
        <!-- 计费模式 -->
        <div class="filter-row">
          <span class="filter-label">计费模式:</span>
          <Checkbox
            :checked="
              isContainerAllChecked(
                'billingModes',
                CONTAINER_FILTER_OPTIONS.billingModes,
              )
            "
            @change="
              (e: any) =>
                handleContainerCheckAll(
                  'billingModes',
                  CONTAINER_FILTER_OPTIONS.billingModes,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="containerFilters.billingModes">
            <Checkbox
              v-for="item in CONTAINER_FILTER_OPTIONS.billingModes"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>

        <!-- 选择区域 -->
        <div class="filter-row">
          <span class="filter-label">选择区域:</span>
          <Checkbox
            :checked="
              isContainerAllChecked('zones', CONTAINER_FILTER_OPTIONS.zones)
            "
            @change="
              (e: any) =>
                handleContainerCheckAll(
                  'zones',
                  CONTAINER_FILTER_OPTIONS.zones,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="containerFilters.zones">
            <Checkbox
              v-for="item in CONTAINER_FILTER_OPTIONS.zones"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>

        <!-- GPU型号 -->
        <div class="filter-row">
          <span class="filter-label">GPU型号:</span>
          <Checkbox
            :checked="
              isContainerAllChecked(
                'gpuModels',
                CONTAINER_FILTER_OPTIONS.gpuModels,
              )
            "
            @change="
              (e: any) =>
                handleContainerCheckAll(
                  'gpuModels',
                  CONTAINER_FILTER_OPTIONS.gpuModels,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="containerFilters.gpuModels">
            <Checkbox
              v-for="item in CONTAINER_FILTER_OPTIONS.gpuModels"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>

        <!-- GPU模式 -->
        <div class="filter-row">
          <span class="filter-label">GPU模式:</span>
          <Checkbox
            :checked="
              isContainerAllChecked(
                'gpuModes',
                CONTAINER_FILTER_OPTIONS.gpuModes,
              )
            "
            @change="
              (e: any) =>
                handleContainerCheckAll(
                  'gpuModes',
                  CONTAINER_FILTER_OPTIONS.gpuModes,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="containerFilters.gpuModes">
            <Checkbox
              v-for="item in CONTAINER_FILTER_OPTIONS.gpuModes"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>

        <!-- GPU数量 -->
        <div class="filter-row">
          <span class="filter-label">GPU数量:</span>
          <Checkbox
            :checked="
              isContainerAllChecked(
                'gpuCounts',
                CONTAINER_FILTER_OPTIONS.gpuCounts,
              )
            "
            @change="
              (e: any) =>
                handleContainerCheckAll(
                  'gpuCounts',
                  CONTAINER_FILTER_OPTIONS.gpuCounts,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="containerFilters.gpuCounts">
            <Checkbox
              v-for="item in CONTAINER_FILTER_OPTIONS.gpuCounts"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>
      </div>

      <!-- 容器产品卡片网格 -->
      <div class="product-grid">
        <div
          v-for="product in pagedContainerProducts"
          :key="product.id"
          class="product-card"
          @click="openContainerDetail(product)"
        >
          <h3 class="card-title">
            <IconGpu class="card-title-icon" /> {{ product.productName }}
          </h3>
          <div class="card-tags">
            <Tag color="blue"
              ><IconMapPin class="tag-icon" />{{ product.zone }}</Tag
            >
            <Tag><IconLink class="tag-icon" />{{ product.interconnect }}</Tag>
          </div>
          <div class="card-price">
            <span class="price-symbol">¥</span>
            <span class="price-value">{{
              product.hourlyPrice.toFixed(2)
            }}</span>
            <span class="price-unit">/小时</span>
          </div>
          <div class="card-specs">
            <div class="spec-grid">
              <div class="spec-item">
                <IconGpu class="spec-icon" /><span class="spec-label"
                  >显存：</span
                ><span class="spec-value">{{ product.gpuMemory }}</span>
              </div>
              <div class="spec-item">
                <IconDriver class="spec-icon" /><span class="spec-label"
                  >驱动：</span
                ><span class="spec-value">{{ product.driverVersion }}</span>
              </div>
              <div class="spec-item">
                <IconGpu class="spec-icon" /><span class="spec-label"
                  >CPU：</span
                ><span class="spec-value">{{ product.cpu }}</span>
              </div>
              <div class="spec-item">
                <IconMemory class="spec-icon" /><span class="spec-label"
                  >内存：</span
                ><span class="spec-value">{{ product.memory }}</span>
              </div>
              <div class="spec-item">
                <IconDisk class="spec-icon" /><span class="spec-label"
                  >系统盘：</span
                ><span class="spec-value">{{ product.systemDisk }}</span>
              </div>
              <div class="spec-item">
                <IconDisk class="spec-icon" /><span class="spec-label"
                  >数据盘：</span
                ><span class="spec-value">{{ product.dataDisk }}</span>
              </div>
            </div>
          </div>
          <Button
            type="primary"
            block
            class="rent-btn"
            @click.stop="openContainerDetail(product)"
          >
            <IconBuy class="btn-icon" />{{ product.availableCount }}套可租
          </Button>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="pagedContainerProducts.length === 0" class="empty-tip">
        <IconSearch class="empty-icon" />
        <p>暂无符合条件的容器产品</p>
      </div>

      <!-- 分页 -->
      <div v-if="filteredContainerProducts.length > 0" class="pagination-wrap">
        <Pagination
          v-model:current="containerPage"
          v-model:pageSize="containerPageSize"
          :total="filteredContainerProducts.length"
          show-quick-jumper
          show-size-changer
          size="small"
          :show-total="(total: number) => `共 ${total} 条`"
        />
      </div>
    </template>

    <!-- ========== 裸金属 Tab 内容 ========== -->
    <template v-if="activeTab === 'bare-metal'">
      <!-- 筛选区 -->
      <div class="mb-4 filter-card">
        <!-- 计费模式 -->
        <div class="filter-row">
          <span class="filter-label">计费模式:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked(
                'billingModes',
                BARE_METAL_FILTER_OPTIONS.billingModes,
              )
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'billingModes',
                  BARE_METAL_FILTER_OPTIONS.billingModes,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="bareMetalFilters.billingModes">
            <Checkbox
              v-for="item in BARE_METAL_FILTER_OPTIONS.billingModes"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>

        <!-- 选择区域 -->
        <div class="filter-row">
          <span class="filter-label">选择区域:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked('zones', BARE_METAL_FILTER_OPTIONS.zones)
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'zones',
                  BARE_METAL_FILTER_OPTIONS.zones,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="bareMetalFilters.zones">
            <Checkbox
              v-for="item in BARE_METAL_FILTER_OPTIONS.zones"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>

        <!-- GPU型号 -->
        <div class="filter-row">
          <span class="filter-label">GPU型号:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked(
                'gpuModels',
                BARE_METAL_FILTER_OPTIONS.gpuModels,
              )
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'gpuModels',
                  BARE_METAL_FILTER_OPTIONS.gpuModels,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="bareMetalFilters.gpuModels">
            <Checkbox
              v-for="item in BARE_METAL_FILTER_OPTIONS.gpuModels"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>

        <!-- GPU数量 -->
        <div class="filter-row">
          <span class="filter-label">GPU数量:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked(
                'gpuCounts',
                BARE_METAL_FILTER_OPTIONS.gpuCounts,
              )
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'gpuCounts',
                  BARE_METAL_FILTER_OPTIONS.gpuCounts,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="bareMetalFilters.gpuCounts">
            <Checkbox
              v-for="item in BARE_METAL_FILTER_OPTIONS.gpuCounts"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>

        <!-- CPU型号 -->
        <div class="filter-row">
          <span class="filter-label">CPU型号:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked(
                'cpuModels',
                BARE_METAL_FILTER_OPTIONS.cpuModels,
              )
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'cpuModels',
                  BARE_METAL_FILTER_OPTIONS.cpuModels,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="bareMetalFilters.cpuModels">
            <Checkbox
              v-for="item in BARE_METAL_FILTER_OPTIONS.cpuModels"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>

        <!-- 互连类型 -->
        <div class="filter-row">
          <span class="filter-label">互连类型:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked(
                'interconnectTypes',
                BARE_METAL_FILTER_OPTIONS.interconnectTypes,
              )
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'interconnectTypes',
                  BARE_METAL_FILTER_OPTIONS.interconnectTypes,
                  e,
                )
            "
            >全选</Checkbox
          >
          <Checkbox.Group v-model:value="bareMetalFilters.interconnectTypes">
            <Checkbox
              v-for="item in BARE_METAL_FILTER_OPTIONS.interconnectTypes"
              :key="item"
              :value="item"
              >{{ item }}</Checkbox
            >
          </Checkbox.Group>
        </div>
      </div>

      <!-- 裸金属产品卡片网格 -->
      <div class="product-grid bm-grid">
        <div
          v-for="product in pagedBareMetalProducts"
          :key="product.id"
          class="product-card bm-card"
          :class="{ 'bm-card--sold-out': !product.available }"
        >
          <!-- 头部：标题 + 标签 -->
          <div class="card-header">
            <div class="card-header-top">
              <h3 class="card-title">
                <IconServer class="card-title-icon" /> {{ product.productName }}
              </h3>
            </div>
            <div class="card-tags">
              <Tag color="blue"
                ><IconMapPin class="tag-icon" />{{ product.zone }}</Tag
              >
              <Tag
                ><IconRent class="tag-icon" />可租至：{{
                  product.rentableUntil
                }}</Tag
              >
            </div>
          </div>

          <!-- 分隔线 -->
          <div class="card-divider"></div>

          <!-- 规格信息 -->
          <div class="card-specs bm-specs">
            <div class="spec-row bm-spec-row">
              <IconGpu class="spec-icon" /><span class="spec-label">CPU</span>
              <span class="spec-value">{{ product.cpuDetail }}</span>
            </div>
            <div class="spec-row bm-spec-row">
              <IconMemory class="spec-icon" /><span class="spec-label"
                >内存</span
              >
              <span class="spec-value">{{ product.memoryDetail }}</span>
            </div>
            <div class="spec-row bm-spec-row">
              <IconGpu class="spec-icon" /><span class="spec-label">GPU</span>
              <span class="spec-value">{{ product.gpuDetail }}</span>
            </div>
            <div class="spec-row bm-spec-row">
              <IconLink class="spec-icon" /><span class="spec-label"
                >互连类型</span
              >
              <span class="spec-value">{{ product.interconnect }}</span>
            </div>
            <div class="spec-row bm-spec-row">
              <IconDisk class="spec-icon" /><span class="spec-label"
                >系统盘</span
              >
              <span class="spec-value">{{ product.systemDisk }}</span>
            </div>
            <div class="spec-row bm-spec-row">
              <IconDisk class="spec-icon" /><span class="spec-label"
                >数据盘</span
              >
              <span class="spec-value">{{ product.dataDisk }}</span>
            </div>
            <div class="spec-row bm-spec-row">
              <IconNet class="spec-icon" /><span class="spec-label">网络</span>
              <span class="spec-value">{{ product.network }}</span>
            </div>
            <div class="spec-row bm-spec-row">
              <IconArch class="spec-icon" /><span class="spec-label">架构</span>
              <span class="spec-value">{{ product.architecture }}</span>
            </div>
          </div>

          <!-- 分隔线 -->
          <div class="card-divider"></div>

          <!-- 底部：价格 + 操作 -->
          <div class="card-footer">
            <div class="card-price">
              <span class="price-symbol">¥</span>
              <span class="price-value">{{
                product.monthlyPrice.toLocaleString('zh-CN', {
                  minimumFractionDigits: 2,
                })
              }}</span>
              <span class="price-unit">/月</span>
            </div>
            <Button
              :type="product.available ? 'primary' : 'default'"
              :disabled="!product.available"
              class="rent-btn"
            >
              {{ product.available ? '立即租用' : '已售罄' }}
            </Button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="pagedBareMetalProducts.length === 0" class="empty-tip">
        <IconSearch class="empty-icon" />
        <p>暂无符合条件的裸金属产品</p>
      </div>

      <!-- 分页 -->
      <div v-if="filteredBareMetalProducts.length > 0" class="pagination-wrap">
        <Pagination
          v-model:current="bareMetalPage"
          v-model:pageSize="bareMetalPageSize"
          :total="filteredBareMetalProducts.length"
          show-quick-jumper
          show-size-changer
          size="small"
          :show-total="(total: number) => `共 ${total} 条`"
        />
      </div>
    </template>

    <!-- ========== 容器详情抽屉 ========== -->
    <Drawer
      :open="drawerOpen"
      :width="680"
      title="产品详情"
      placement="right"
      @close="closeDrawer"
    >
      <template v-if="selectedProduct">
        <!-- 产品信息 -->
        <h2 class="section-title">产品信息</h2>
        <div class="desc-table">
          <div v-for="(row, i) in productInfoRows" :key="i" class="desc-row">
            <div v-for="cell in row" :key="cell.label" class="desc-cell">
              <span class="desc-label">{{ cell.label }}</span>
              <span class="desc-value">{{ cell.value }}</span>
            </div>
          </div>
        </div>

        <Divider />

        <!-- 计费配置 -->
        <h2 class="section-title">计费配置</h2>
        <div class="billing-config">
          <div class="config-item">
            <span class="config-label">计费模式</span>
            <Radio.Group
              v-model:value="selectedBillingMode"
              button-style="solid"
            >
              <Radio.Button value="按量计费">按量计费</Radio.Button>
              <Radio.Button value="包月">包月</Radio.Button>
              <Radio.Button value="包年">包年</Radio.Button>
            </Radio.Group>
          </div>
          <div class="config-item">
            <span class="config-label">购买卡数</span>
            <InputNumber
              v-model:value="purchaseCardCount"
              :min="1"
              :max="selectedProduct.availableCount"
            />
            <span class="config-hint"
              >最大卡数：{{ selectedProduct.availableCount }}</span
            >
          </div>
        </div>

        <Divider />

        <!-- 计费信息 -->
        <h2 class="section-title">计费信息</h2>
        <div class="desc-table">
          <div v-for="(row, i) in billingInfoRows" :key="i" class="desc-row">
            <div v-for="cell in row" :key="cell.label" class="desc-cell">
              <span class="desc-label">{{ cell.label }}</span>
              <span class="desc-value">{{ cell.value }}</span>
            </div>
          </div>
        </div>

        <Divider />

        <!-- 底部结算 -->
        <div class="settlement">
          <div class="settlement-item">
            <span class="settlement-label">购买套数：</span>
            <InputNumber
              v-model:value="purchaseSetCount"
              :min="1"
              :max="selectedProduct.availableCount"
            />
            <span class="config-hint"
              >最大套数：{{ selectedProduct.availableCount }}</span
            >
          </div>
          <div class="settlement-item">
            <span class="settlement-label">单价：</span>
            <span class="settlement-price">￥{{ unitPrice.toFixed(2) }}</span>
            <span class="settlement-unit">{{ priceUnit }}</span>
          </div>
          <div class="settlement-item">
            <span class="settlement-label">总价：</span>
            <span class="settlement-price total"
              >￥{{ totalPrice.toFixed(2) }}</span
            >
            <span class="settlement-unit">{{ priceUnit }}</span>
          </div>
        </div>
      </template>

      <template #footer>
        <div class="drawer-footer">
          <Button @click="closeDrawer">取消</Button>
          <Button type="primary">立即购买</Button>
        </div>
      </template>
    </Drawer>
  </div>
</template>

<style scoped>
.market-page {
  min-height: calc(100vh - 64px - 120px);
}

/* ========== 筛选区 ========== */
.filter-card {
  padding: 20px;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
  line-height: 32px;
}

.filter-row:last-child {
  margin-bottom: 0;
}

.filter-label {
  flex-shrink: 0;
  width: 80px;
  font-size: 14px;
  color: #666;
}

/* ========== 产品卡片网格 ========== */
.product-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.bm-grid {
  grid-template-columns: repeat(2, 1fr);
}

@media (max-width: 1200px) {
  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .bm-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .product-grid,
  .bm-grid {
    grid-template-columns: 1fr;
  }
}

/* ========== 产品卡片 ========== */
.product-card {
  padding: 20px;
  cursor: pointer;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  transition: all 0.3s;
}

.product-card:hover {
  border-color: transparent;
  box-shadow: 0 4px 16px rgb(0 0 0 / 12%);
}

.card-title {
  display: flex;
  gap: 6px;
  align-items: center;
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.card-title-icon {
  flex-shrink: 0;
  font-size: 18px;
  color: #1677ff;
}

.card-tags {
  margin-bottom: 12px;
}

.card-price {
  display: flex;
  gap: 2px;
  align-items: baseline;
  margin-bottom: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.price-symbol {
  font-size: 14px;
}

.price-value {
  font-size: 24px;
}

.price-unit {
  font-size: 14px;
  font-weight: 400;
  color: #999;
}

/* ========== 标签图标 ========== */
.tag-icon {
  flex-shrink: 0;
  margin-right: 2px;
  font-size: 12px;
  vertical-align: -1px;
}

/* ========== 规格信息 ========== */
.card-specs {
  margin-bottom: 16px;
}

.spec-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 16px;
}

.spec-item {
  display: flex;
  gap: 4px;
  align-items: center;
  font-size: 13px;
  line-height: 22px;
}

.spec-icon {
  flex-shrink: 0;
  font-size: 13px;
  color: #8c8c8c;
}

.spec-label {
  color: #999;
  white-space: nowrap;
}

.spec-value {
  color: #333;
}

/* ========== 操作按钮 ========== */
.rent-btn {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
}

.btn-icon {
  font-size: 14px;
}

/* ========== 裸金属卡片（自定义div） ========== */
.bm-card {
  position: relative;
  padding: 24px;
  cursor: pointer;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  transition: all 0.3s;
}

.bm-card:hover {
  border-color: transparent;
  box-shadow: 0 4px 16px rgb(0 0 0 / 12%);
}

.bm-card .card-header {
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.bm-card .card-title {
  margin-bottom: 10px;
}

.bm-card .card-tags {
  margin-bottom: 0;
}

.bm-card .card-specs {
  margin-bottom: 16px;
}

.bm-spec-row {
  display: flex;
  gap: 6px;
  align-items: center;
  font-size: 13px;
  line-height: 28px;
}

.bm-spec-row .spec-icon {
  flex-shrink: 0;
  font-size: 14px;
  color: #8c8c8c;
}

.bm-spec-row .spec-label {
  flex-shrink: 0;
  width: 72px;
  color: #999;
}

.bm-spec-row .spec-value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #333;
  white-space: nowrap;
}

.bm-card .card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.bm-card .card-price {
  margin-bottom: 0;
}

.bm-card--sold-out:hover {
  cursor: default;
}

/* ========== 分页 ========== */
.pagination-wrap {
  display: flex;
  justify-content: center;
  padding: 16px 0;
}

/* ========== 空状态 ========== */
.empty-tip {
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

.empty-tip p {
  margin: 0;
  font-size: 14px;
}

/* ========== 抽屉内样式 ========== */
.section-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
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
  width: 80px;
  font-size: 13px;
  color: #999;
}

.desc-value {
  font-size: 13px;
  font-weight: 500;
  color: #333;
}

.billing-config {
  margin-bottom: 8px;
}

.config-item {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 16px;
}

.config-label {
  flex-shrink: 0;
  width: 80px;
  color: #666;
}

.config-hint {
  font-size: 12px;
  color: #999;
}

.settlement {
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
}

.settlement-item {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}

.settlement-item:last-child {
  margin-bottom: 0;
}

.settlement-label {
  color: #666;
}

.settlement-price {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a2e;
}

.settlement-price.total {
  font-size: 22px;
}

.settlement-unit {
  font-size: 13px;
  color: #999;
}

.drawer-footer {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
