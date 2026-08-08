<script lang="ts" setup>
import type { OrderInfo, PurchaseAllocationType } from '#/mock/order';
import type {
  BareMetalProductCard,
  ContainerProductCard,
} from '#/mock/portal/market';
import type { UserResourceInfo } from '#/mock/user-resource';

import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { createIconifyIcon } from '@vben/icons';

import {
  Button,
  Checkbox,
  Divider,
  Drawer,
  InputNumber,
  message,
  Pagination,
  Popconfirm,
  Radio,
  Tabs,
  Tag,
} from 'ant-design-vue';

import { clusterByName } from '#/mock/cluster';
import { MOCK_NODES } from '#/mock/node';
import { MOCK_ORDERS } from '#/mock/order';
import {
  buildBareMetalFilterOptions,
  buildBareMetalProducts,
  buildContainerFilterOptions,
  buildContainerProducts,
} from '#/mock/portal/market';
import { MOCK_SPECS } from '#/mock/spec';
import { genResourceId, pushUserResource } from '#/mock/user-resource';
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

// 可变数据源：节点和订单可被购买操作修改，用 ref 包裹以便 computed 响应式刷新
const nodes = ref([...MOCK_NODES]);
const orders = ref<OrderInfo[]>([...MOCK_ORDERS]);

// === 聚合产品（依赖 nodes，购买后自动刷新可用数量） ===
const containerProducts = computed(() =>
  buildContainerProducts(undefined, nodes.value),
);
const bareMetalProducts = computed(() =>
  buildBareMetalProducts(undefined, nodes.value),
);
const containerFilterOptions = computed(() =>
  buildContainerFilterOptions(undefined, nodes.value),
);
const bareMetalFilterOptions = computed(() =>
  buildBareMetalFilterOptions(undefined, nodes.value),
);

// === Tab 状态 ===
const activeTab = ref<'bare-metal' | 'container'>('container');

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
  clusters: [] as string[],
  gpuModels: [] as string[],
  modes: [] as string[],
  gpuCounts: [] as string[],
});

// === 裸金属筛选状态 ===
const bareMetalFilters = ref({
  billingModes: [] as string[],
  clusters: [] as string[],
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
  return containerProducts.value.filter((p) => {
    const f = containerFilters.value;
    if (
      f.billingModes.length > 0 &&
      !f.billingModes.some((m) => p.billingModes.includes(m as any))
    )
      return false;
    if (f.clusters.length > 0 && !f.clusters.includes(p.cluster)) return false;
    if (f.gpuModels.length > 0 && !f.gpuModels.includes(p.gpuModel))
      return false;
    if (f.modes.length > 0 && !f.modes.includes(p.mode)) return false;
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
  return bareMetalProducts.value.filter((p) => {
    const f = bareMetalFilters.value;
    if (
      f.billingModes.length > 0 &&
      !f.billingModes.some((m) => p.billingModes.includes(m as any))
    )
      return false;
    if (f.clusters.length > 0 && !f.clusters.includes(p.cluster)) return false;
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

// === 详情抽屉 ===
const drawerOpen = ref(false);
const selectedProduct = ref<BareMetalProductCard | ContainerProductCard | null>(
  null,
);
const selectedProductKind = ref<'bare-metal' | 'container'>('container');
const selectedBillingMode = ref<'包年' | '包月' | '按量'>('按量');
const purchaseSetCount = ref(1);

function openContainerDetail(product: ContainerProductCard) {
  selectedProduct.value = product;
  selectedProductKind.value = 'container';
  selectedBillingMode.value = '按量';
  purchaseSetCount.value = 1;
  drawerOpen.value = true;
}

function openBareMetalDetail(product: BareMetalProductCard) {
  selectedProduct.value = product;
  selectedProductKind.value = 'bare-metal';
  selectedBillingMode.value = '包月';
  purchaseSetCount.value = 1;
  drawerOpen.value = true;
}

function closeDrawer() {
  drawerOpen.value = false;
  selectedProduct.value = null;
}

// 当前选中产品的规格卡数（容器按规格，裸金属=节点总卡数）
const currentGpuCount = computed(() => {
  const p = selectedProduct.value;
  if (!p) return 0;
  return p.gpuCount;
});

// 容器：购买总卡数 = 规格卡数 × 套数
const totalGpuCount = computed(
  () => currentGpuCount.value * purchaseSetCount.value,
);

const productInfoRows = computed(() => {
  const p = selectedProduct.value;
  if (!p) return [];
  // 容器有 cpu/memory 数值；裸金属只有 cpuDetail/memoryDetail 字符串
  const isContainer = selectedProductKind.value === 'container';
  const cpuValue = isContainer
    ? `${(p as ContainerProductCard).cpu}核`
    : (p as BareMetalProductCard).cpuDetail;
  const memoryValue = isContainer
    ? `${(p as ContainerProductCard).memory}GB`
    : (p as BareMetalProductCard).memoryDetail;
  return [
    [
      { label: '产品名称', value: p.productName },
      { label: '产品ID', value: p.id },
    ],
    [
      { label: '区域', value: p.cluster },
      { label: 'GPU型号', value: p.gpuModel },
    ],
    [
      { label: 'GPU数量', value: String(p.gpuCount) },
      { label: '显存', value: p.gpuMemory },
    ],
    [
      { label: 'CPU', value: cpuValue },
      { label: '内存', value: memoryValue },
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
  if (selectedProductKind.value === 'container') {
    return [
      [
        { label: 'GPU型号', value: p.gpuModel },
        { label: '区域', value: p.cluster },
      ],
      [
        { label: 'GPU总数', value: String(totalGpuCount.value) },
        { label: '总显存', value: p.gpuMemory },
      ],
      [
        { label: '总CPU', value: `${(p as ContainerProductCard).cpu}核` },
        { label: '总内存', value: `${(p as ContainerProductCard).memory}GB` },
      ],
      [
        { label: '系统盘', value: p.systemDisk },
        { label: '数据盘', value: p.dataDisk },
      ],
    ];
  }
  // 裸金属
  return [
    [
      { label: 'GPU型号', value: p.gpuModel },
      { label: '区域', value: p.cluster },
    ],
    [
      { label: 'GPU数量', value: String(p.gpuCount) },
      { label: '显存', value: p.gpuMemory },
    ],
    [
      { label: 'CPU', value: (p as BareMetalProductCard).cpuDetail },
      { label: '内存', value: (p as BareMetalProductCard).memoryDetail },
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
  if (selectedBillingMode.value === '按量') {
    return selectedProductKind.value === 'container'
      ? (p as ContainerProductCard).hourlyPrice
      : 0;
  }
  if (selectedBillingMode.value === '包月') return p.monthlyPrice;
  return p.yearlyPrice;
});

const priceUnit = computed(() => {
  if (selectedBillingMode.value === '按量') return '/小时';
  if (selectedBillingMode.value === '包月') return '/月';
  return '/年';
});

const totalPrice = computed(() => {
  return unitPrice.value * purchaseSetCount.value;
});

// === 购买逻辑 ===
function genOrderId(): string {
  const ts = new Date()
    .toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    .replaceAll(/[/\-: ]/g, '');
  return `ORD-${ts}`;
}

function expireTimeFor(mode: '包年' | '包月' | '按量'): string {
  if (mode === '按量') return '-';
  const now = new Date();
  if (mode === '包月') now.setMonth(now.getMonth() + 1);
  else now.setFullYear(now.getFullYear() + 1);
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} 00:00:00`;
}

function confirmPurchase() {
  const p = selectedProduct.value;
  if (!p) return;
  const sets = purchaseSetCount.value;
  const billingMode = selectedBillingMode.value;

  if (selectedProductKind.value === 'container') {
    const cp = p as ContainerProductCard;
    const spec = MOCK_SPECS.find((s) => s.id === cp.specId);
    if (!spec) return;
    const allocationType: PurchaseAllocationType =
      spec.mode === '共享' ? 'vGPU购买' : '弹性购买';
    // 在该区域找到匹配节点，按套数扣减 allocatedGpu（每套扣 spec.gpuCount 张卡）
    const matchedNodes = new Set(
      nodes.value.filter(
        (n) =>
          n.resourceType === '容器' &&
          n.status === '就绪' &&
          n.isOnline &&
          n.allocationType !== '整机分配' &&
          n.allocationType !== '整机购买',
      ),
    );
    const cardPerSet = spec.gpuCount;
    const nodeIds: number[] = [];

    // 购买前先检查总容量是否足够，避免扣减后才发现不足
    let totalAvailable = 0;
    for (const n of nodes.value) {
      if (
        !matchedNodes.has(n) ||
        n.status !== '就绪' ||
        !n.isOnline ||
        n.allocationType === '整机分配' ||
        n.allocationType === '整机购买'
      )
        continue;
      totalAvailable += Math.floor(
        Math.max(0, n.totalGpu - n.allocatedGpu) / cardPerSet,
      );
    }

    if (totalAvailable < sets) {
      message.warning(`可用容量不足（剩余${totalAvailable}套，需要${sets}套）`);
      return;
    }

    let remainingSets = sets;
    const updatedNodes = nodes.value.map((n) => {
      if (!matchedNodes.has(n) || remainingSets <= 0) return n;
      const canTake = Math.floor(
        Math.max(0, n.totalGpu - n.allocatedGpu) / cardPerSet,
      );
      if (canTake <= 0) return n;
      const take = Math.min(canTake, remainingSets);
      remainingSets -= take;
      nodeIds.push(n.id);
      return {
        ...n,
        allocatedGpu: n.allocatedGpu + take * cardPerSet,
        allocationType,
      };
    });
    nodes.value = updatedNodes;
    const actualSets = sets; // 容量已检查，实际套数=请求套数

    const order: OrderInfo = {
      id: genOrderId(),
      specId: spec.id,
      specName: spec.name,
      gpuModel: spec.gpuModel,
      mode: spec.mode,
      sets: actualSets,
      gpuCount: spec.gpuCount,
      billingMode,
      totalPrice: unitPrice.value * actualSets,
      allocationType,
      purchaseTime: new Date().toLocaleString('zh-CN'),
      expireTime: expireTimeFor(billingMode),
      resourceStatus: '使用中',
      username: 'test01',
      nodeIds,
    };
    orders.value = [...orders.value, order];
    // T063: 购买后联动生成 user-resource，进入资源总览（智算服务）
    const resource: UserResourceInfo = {
      id: genResourceId(),
      productCode: cp.productCode,
      specId: spec.id,
      gpuModel: spec.gpuModel,
      clusterId: clusterByName(cp.cluster)?.id ?? 0,
      nodeIds,
      gpuCount: spec.gpuCount * actualSets,
      cpu: spec.cpu,
      memory: spec.memory,
      billingMode,
      runtime: '0秒',
      useStatus: '空闲',
      purchaseTime: order.purchaseTime,
      expireTime: order.expireTime,
      username: 'test01',
    };
    pushUserResource(resource);
    message.success(`购买成功：${spec.name} × ${actualSets} 套`);
  } else {
    const bp = p as BareMetalProductCard;
    const spec = MOCK_SPECS.find((s) => s.id === bp.specId);
    if (!spec) return;
    // 裸金属：整机购买，占满节点
    nodes.value = nodes.value.map((n) =>
      n.id === bp.nodeId
        ? {
            ...n,
            allocatedGpu: n.totalGpu,
            allocationType: '整机购买' as const,
          }
        : n,
    );
    const order: OrderInfo = {
      id: genOrderId(),
      specId: spec.id,
      specName: spec.name,
      gpuModel: spec.gpuModel,
      mode: '整机',
      sets: 1,
      gpuCount: spec.gpuCount,
      billingMode,
      totalPrice: unitPrice.value,
      allocationType: '整机购买',
      purchaseTime: new Date().toLocaleString('zh-CN'),
      expireTime: expireTimeFor(billingMode),
      resourceStatus: '使用中',
      username: 'test01',
      nodeIds: [bp.nodeId],
    };
    orders.value = [...orders.value, order];
    // T063: 购买后联动生成 user-resource，进入资源总览（智算服务）
    const node = nodes.value.find((n) => n.id === bp.nodeId);
    const resource: UserResourceInfo = {
      id: genResourceId(),
      productCode: bp.productCode,
      specId: spec.id,
      gpuModel: spec.gpuModel,
      clusterId: node?.clusterId ?? 0,
      nodeIds: [bp.nodeId],
      gpuCount: spec.gpuCount,
      cpu: spec.cpu,
      memory: spec.memory,
      billingMode,
      runtime: '0秒',
      useStatus: '空闲',
      purchaseTime: order.purchaseTime,
      expireTime: order.expireTime,
      username: 'test01',
    };
    pushUserResource(resource);
    message.success(`租用成功：${bp.productName}`);
  }

  closeDrawer();
}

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
    <Tabs v-model:active-key="activeTab" class="market-tabs mb-4">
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
                containerFilterOptions.billingModes,
              )
            "
            @change="
              (e: any) =>
                handleContainerCheckAll(
                  'billingModes',
                  containerFilterOptions.billingModes,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="containerFilters.billingModes">
            <Checkbox
              v-for="item in containerFilterOptions.billingModes"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
          </Checkbox.Group>
        </div>

        <!-- 选择区域 -->
        <div class="filter-row">
          <span class="filter-label">选择区域:</span>
          <Checkbox
            :checked="
              isContainerAllChecked('clusters', containerFilterOptions.clusters)
            "
            @change="
              (e: any) =>
                handleContainerCheckAll(
                  'clusters',
                  containerFilterOptions.clusters,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="containerFilters.clusters">
            <Checkbox
              v-for="item in containerFilterOptions.clusters"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
          </Checkbox.Group>
        </div>

        <!-- GPU型号 -->
        <div class="filter-row">
          <span class="filter-label">GPU型号:</span>
          <Checkbox
            :checked="
              isContainerAllChecked(
                'gpuModels',
                containerFilterOptions.gpuModels,
              )
            "
            @change="
              (e: any) =>
                handleContainerCheckAll(
                  'gpuModels',
                  containerFilterOptions.gpuModels,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="containerFilters.gpuModels">
            <Checkbox
              v-for="item in containerFilterOptions.gpuModels"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
          </Checkbox.Group>
        </div>

        <!-- GPU模式 -->
        <div class="filter-row">
          <span class="filter-label">GPU模式:</span>
          <Checkbox
            :checked="
              isContainerAllChecked('modes', containerFilterOptions.modes)
            "
            @change="
              (e: any) =>
                handleContainerCheckAll(
                  'modes',
                  containerFilterOptions.modes,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="containerFilters.modes">
            <Checkbox
              v-for="item in containerFilterOptions.modes"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
          </Checkbox.Group>
        </div>

        <!-- GPU数量 -->
        <div class="filter-row">
          <span class="filter-label">GPU数量:</span>
          <Checkbox
            :checked="
              isContainerAllChecked(
                'gpuCounts',
                containerFilterOptions.gpuCounts,
              )
            "
            @change="
              (e: any) =>
                handleContainerCheckAll(
                  'gpuCounts',
                  containerFilterOptions.gpuCounts,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="containerFilters.gpuCounts">
            <Checkbox
              v-for="item in containerFilterOptions.gpuCounts"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
          </Checkbox.Group>
        </div>
      </div>

      <!-- 容器产品卡片网格 -->
      <div class="product-grid">
        <div
          v-for="product in pagedContainerProducts"
          :key="product.id"
          class="product-card"
          :class="{
            'product-card--sold-out': product.displayState === '售罄',
            'product-card--offline': product.displayState === '集群离线',
          }"
          @click="
            product.displayState === '可购' && openContainerDetail(product)
          "
        >
          <h3 class="card-title">
            <IconGpu class="card-title-icon" /> {{ product.productName }}
          </h3>
          <div class="card-tags">
            <Tag color="blue">
              <IconMapPin class="tag-icon" />{{ product.cluster }}
            </Tag>
            <Tag><IconLink class="tag-icon" />{{ product.interconnect }}</Tag>
            <Tag v-if="product.displayState === '售罄'" color="warning">
              已售罄
            </Tag>
            <Tag v-if="product.displayState === '集群离线'" color="error">
              集群离线
            </Tag>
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
                  >GPU卡数：</span
                ><span class="spec-value">{{ product.gpuCount }}卡</span>
              </div>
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
                ><span class="spec-value">{{ product.cpu }}核</span>
              </div>
              <div class="spec-item">
                <IconMemory class="spec-icon" /><span class="spec-label"
                  >内存：</span
                ><span class="spec-value">{{ product.memory }}GB</span>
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
            :disabled="product.displayState !== '可购'"
            @click.stop="
              product.displayState === '可购' && openContainerDetail(product)
            "
          >
            <IconBuy class="btn-icon" />{{
              product.displayState === '可购'
                ? `${product.availableCount}套可租`
                : product.displayState === '售罄'
                  ? '已售罄'
                  : '集群离线'
            }}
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
          v-model:page-size="containerPageSize"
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
                bareMetalFilterOptions.billingModes,
              )
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'billingModes',
                  bareMetalFilterOptions.billingModes,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="bareMetalFilters.billingModes">
            <Checkbox
              v-for="item in bareMetalFilterOptions.billingModes"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
          </Checkbox.Group>
        </div>

        <!-- 选择区域 -->
        <div class="filter-row">
          <span class="filter-label">选择区域:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked('clusters', bareMetalFilterOptions.clusters)
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'clusters',
                  bareMetalFilterOptions.clusters,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="bareMetalFilters.clusters">
            <Checkbox
              v-for="item in bareMetalFilterOptions.clusters"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
          </Checkbox.Group>
        </div>

        <!-- GPU型号 -->
        <div class="filter-row">
          <span class="filter-label">GPU型号:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked(
                'gpuModels',
                bareMetalFilterOptions.gpuModels,
              )
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'gpuModels',
                  bareMetalFilterOptions.gpuModels,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="bareMetalFilters.gpuModels">
            <Checkbox
              v-for="item in bareMetalFilterOptions.gpuModels"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
          </Checkbox.Group>
        </div>

        <!-- GPU数量 -->
        <div class="filter-row">
          <span class="filter-label">GPU数量:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked(
                'gpuCounts',
                bareMetalFilterOptions.gpuCounts,
              )
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'gpuCounts',
                  bareMetalFilterOptions.gpuCounts,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="bareMetalFilters.gpuCounts">
            <Checkbox
              v-for="item in bareMetalFilterOptions.gpuCounts"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
          </Checkbox.Group>
        </div>

        <!-- CPU型号 -->
        <div class="filter-row">
          <span class="filter-label">CPU型号:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked(
                'cpuModels',
                bareMetalFilterOptions.cpuModels,
              )
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'cpuModels',
                  bareMetalFilterOptions.cpuModels,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="bareMetalFilters.cpuModels">
            <Checkbox
              v-for="item in bareMetalFilterOptions.cpuModels"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
          </Checkbox.Group>
        </div>

        <!-- 互连类型 -->
        <div class="filter-row">
          <span class="filter-label">互连类型:</span>
          <Checkbox
            :checked="
              isBareMetalAllChecked(
                'interconnectTypes',
                bareMetalFilterOptions.interconnectTypes,
              )
            "
            @change="
              (e: any) =>
                handleBareMetalCheckAll(
                  'interconnectTypes',
                  bareMetalFilterOptions.interconnectTypes,
                  e,
                )
            "
          >
            全选
          </Checkbox>
          <Checkbox.Group v-model:value="bareMetalFilters.interconnectTypes">
            <Checkbox
              v-for="item in bareMetalFilterOptions.interconnectTypes"
              :key="item"
              :value="item"
            >
              {{ item }}
            </Checkbox>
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
          @click="product.available && openBareMetalDetail(product)"
        >
          <!-- 头部：标题 + 标签 -->
          <div class="card-header">
            <div class="card-header-top">
              <h3 class="card-title">
                <IconServer class="card-title-icon" /> {{ product.productName }}
              </h3>
            </div>
            <div class="card-tags">
              <Tag color="blue">
                <IconMapPin class="tag-icon" />{{ product.cluster }}
              </Tag>
              <Tag>
                <IconRent class="tag-icon" />可租至：{{ product.rentableUntil }}
              </Tag>
              <Tag v-if="product.displayState === '集群离线'" color="error">
                集群离线
              </Tag>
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
              @click.stop="product.available && openBareMetalDetail(product)"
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
          v-model:page-size="bareMetalPageSize"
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
              <template v-if="selectedProductKind === 'container'">
                <Radio.Button value="按量">按量</Radio.Button>
                <Radio.Button value="包月">包月</Radio.Button>
                <Radio.Button value="包年">包年</Radio.Button>
              </template>
              <template v-else>
                <Radio.Button value="包月">包月</Radio.Button>
                <Radio.Button value="包年">包年</Radio.Button>
              </template>
            </Radio.Group>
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
            <span class="settlement-label">{{
              selectedProductKind === 'container' ? '购买套数：' : '租用数量：'
            }}</span>
            <InputNumber
              v-model:value="purchaseSetCount"
              :min="1"
              :max="
                selectedProductKind === 'container'
                  ? (selectedProduct as ContainerProductCard).availableCount
                  : 1
              "
              :disabled="selectedProductKind === 'bare-metal'"
            />
            <span class="config-hint">{{
              selectedProductKind === 'container'
                ? `最大套数：${(selectedProduct as ContainerProductCard).availableCount}`
                : '裸金属整机租用，固定 1 台'
            }}</span>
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
          <Popconfirm
            :title="
              selectedProductKind === 'container'
                ? `确认购买 ${purchaseSetCount} 套？`
                : '确认租用该裸金属整机？'
            "
            ok-text="确认"
            cancel-text="取消"
            @confirm="confirmPurchase"
          >
            <Button type="primary">立即购买</Button>
          </Popconfirm>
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

/* T067/FR-027：售罄/集群离线卡片置灰 */
.product-card--sold-out,
.product-card--offline {
  opacity: 0.6;
}

.product-card--sold-out:hover,
.product-card--offline:hover {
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
