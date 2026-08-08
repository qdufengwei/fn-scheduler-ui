<script setup lang="ts">
import type { ProductInfo, ProductLifecycle } from '#/mock/product';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import {
  Button,
  Form,
  FormItem,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'ant-design-vue';

import ListPageLayout from '#/components/business/list-page-layout.vue';
import {
  clusterOf,
  lifecycle,
  MOCK_PRODUCTS,
  productStock,
  specOf,
} from '#/mock/product';
import { showNotify, showWarning } from '#/utils/notify';

const rows = ref<ProductInfo[]>([...MOCK_PRODUCTS]);

// === 筛选 ===
const filters = ref({
  name: '',
  onShelf: undefined as '已上架' | '已停用' | '草稿' | undefined,
});

const statusOptions = [
  { label: '草稿', value: '草稿' },
  { label: '已上架', value: '已上架' },
  { label: '已停用', value: '已停用' },
];

const lifecycleColor: Record<ProductLifecycle, string> = {
  草稿: 'default',
  已上架: 'success',
  已停用: 'warning',
};

const filteredRows = computed(() => {
  return rows.value.filter((r) => {
    const byName =
      !filters.value.name ||
      r.name.toLowerCase().includes(filters.value.name.toLowerCase()) ||
      r.productCode.toLowerCase().includes(filters.value.name.toLowerCase());
    const byStatus =
      !filters.value.onShelf || lifecycle(r) === filters.value.onShelf;
    return byName && byStatus;
  });
});

const resetFilters = () => {
  filters.value = { name: '', onShelf: undefined };
};

// 库存展示
const stockText = (p: ProductInfo) => {
  const s = productStock(p);
  return `${s.used} / ${s.total}`;
};

// === 表格列 ===
const columns = [
  {
    title: '产品编码',
    dataIndex: 'productCode',
    key: 'productCode',
    width: 200,
  },
  { title: '产品名称', key: 'name', width: 180 },
  { title: '所属集群', key: 'cluster', width: 120 },
  { title: '集群状态', key: 'clusterStatus', width: 100 },
  { title: '规格编码', dataIndex: 'specCode', key: 'specCode', width: 220 },
  { title: '已用/总数', key: 'stock', width: 110 },
  { title: 'GPU 模式', key: 'mode', width: 90 },
  { title: '上架状态', key: 'lifecycle', width: 130 },
  { title: '操作', key: 'action', width: 220, fixed: 'right' as const },
];

// === 上架开关 ===
const toggleOnShelf = (record: ProductInfo, checked: boolean) => {
  if (checked && !record.priced) {
    showWarning('请先在价格配置中填写价格再上架');
    return;
  }
  if (!checked) {
    // 取消上架由 Popconfirm + confirmOffShelf 处理，这里不重复逻辑
    return;
  }
  const idx = rows.value.findIndex((r) => r.productCode === record.productCode);
  if (idx !== -1) rows.value[idx] = { ...record, onShelf: true };
  showNotify(`产品 ${record.name} 已上架`);
};

const confirmOffShelf = (record: ProductInfo) => {
  const idx = rows.value.findIndex((r) => r.productCode === record.productCode);
  if (idx !== -1) rows.value[idx] = { ...record, onShelf: false };
  showNotify(`产品 ${record.name} 已停用（价格保留）`);
};

// === 价格配置 Drawer ===
const priceForm = ref<null | ProductInfo>(null);
const priceRows = ref<
  Array<{ billingMode: string; price: number; unit: string }>
>([]);

const [PriceConfigDrawer, priceDrawerApi] = useVbenDrawer({
  title: '价格配置',
  class: 'w-[640px]!',
  contentClass: 'p-6',
  footerClass: 'px-6 py-4',
});

const openPriceConfig = (record: ProductInfo) => {
  priceForm.value = { ...record };
  const spec = specOf(record);
  const isWhole = spec?.mode === '整机';
  priceRows.value = [];
  if (!isWhole && record.price.hourly !== undefined) {
    priceRows.value.push({
      billingMode: '按量',
      price: record.price.hourly,
      unit: '元/小时',
    });
  }
  if (record.price.monthly !== undefined) {
    priceRows.value.push({
      billingMode: '包月',
      price: record.price.monthly,
      unit: '元/月',
    });
  }
  if (record.price.yearly !== undefined) {
    priceRows.value.push({
      billingMode: '包年',
      price: record.price.yearly,
      unit: '元/年',
    });
  }
  if (priceRows.value.length === 0) {
    priceRows.value.push({ billingMode: '按量', price: 0, unit: '元/小时' });
  }
  priceDrawerApi.open();
};

const addPriceRow = () => {
  priceRows.value.push({ billingMode: '按量', price: 0, unit: '元/小时' });
};

const removePriceRow = (idx: number) => {
  priceRows.value.splice(idx, 1);
};

const savePriceConfig = () => {
  const form = priceForm.value;
  if (!form) return;
  const isWhole = specOf(form)?.mode === '整机';
  const price: ProductInfo['price'] = {};
  for (const row of priceRows.value) {
    if (row.billingMode === '按量' && !isWhole) price.hourly = row.price;
    if (row.billingMode === '包月') price.monthly = row.price;
    if (row.billingMode === '包年') price.yearly = row.price;
  }
  const idx = rows.value.findIndex((r) => r.productCode === form.productCode);
  if (idx !== -1) {
    const current = rows.value[idx];
    if (!current) return;
    const priced = priceRows.value.some((r) => r.price > 0);
    rows.value[idx] = { ...current, price, priced };
  }
  showNotify(`产品 ${form.name} 价格配置已保存`);
  priceDrawerApi.close();
};

// === 编辑名称 ===
const editNameModalOpen = ref(false);
const editNameForm = ref<{ name: string; productCode: string }>({
  productCode: '',
  name: '',
});
const editNameRecord = ref<null | ProductInfo>(null);

const openEditName = (record: ProductInfo) => {
  editNameRecord.value = record;
  editNameForm.value = { productCode: record.productCode, name: record.name };
  editNameModalOpen.value = true;
};

const saveEditName = () => {
  const record = editNameRecord.value;
  if (!record) return;
  const idx = rows.value.findIndex((r) => r.productCode === record.productCode);
  if (idx !== -1) {
    const current = rows.value[idx];
    if (!current) return;
    rows.value[idx] = { ...current, name: editNameForm.value.name };
  }
  showNotify(`产品名称已修改为"${editNameForm.value.name}"`);
  editNameModalOpen.value = false;
};
</script>

<template>
  <ListPageLayout>
    <template #filters>
      <div class="flex flex-wrap items-center gap-4">
        <Input
          v-model:value="filters.name"
          allow-clear
          placeholder="产品名称/编码"
          style="width: 240px"
        />
        <Select
          v-model:value="filters.onShelf"
          allow-clear
          placeholder="上架状态"
          style="width: 140px"
          :options="statusOptions"
        />
      </div>
    </template>
    <template #filterActions>
      <Button type="primary">搜索</Button>
      <Button @click="resetFilters">清空</Button>
    </template>

    <Table
      row-key="productCode"
      :columns="columns"
      :data-source="filteredRows"
      :pagination="{ pageSize: 10, showSizeChanger: true }"
      :scroll="{ x: 1600 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'cluster'">
          {{ clusterOf(record as ProductInfo)?.name ?? '-' }}
        </template>
        <template v-else-if="column.key === 'clusterStatus'">
          <Tag
            :color="
              clusterOf(record as ProductInfo)?.status === '在线'
                ? 'success'
                : 'default'
            "
          >
            {{ clusterOf(record as ProductInfo)?.status ?? '-' }}
          </Tag>
        </template>
        <template v-else-if="column.key === 'stock'">
          {{ stockText(record as ProductInfo) }}
        </template>
        <template v-else-if="column.key === 'mode'">
          {{ specOf(record as ProductInfo)?.mode ?? '-' }}
        </template>
        <template v-else-if="column.key === 'lifecycle'">
          <div class="flex items-center gap-2">
            <Popconfirm
              v-if="record.priced && record.onShelf"
              title="停用后产品将从市场消失，确认？"
              @confirm="confirmOffShelf(record as ProductInfo)"
            >
              <Switch :checked="record.onShelf" size="small" />
            </Popconfirm>
            <Switch
              v-else-if="record.priced && !record.onShelf"
              :checked="false"
              size="small"
              @change="
                (v) => toggleOnShelf(record as ProductInfo, v as boolean)
              "
            />
            <Tooltip v-else title="请先在编辑中填写价格再上架">
              <Switch :checked="false" size="small" disabled />
            </Tooltip>
            <Tag :color="lifecycleColor[lifecycle(record as ProductInfo)]">
              {{ lifecycle(record as ProductInfo) }}
            </Tag>
          </div>
        </template>
        <template v-else-if="column.key === 'name'">
          {{ (record as ProductInfo).name }}
        </template>
        <template v-else-if="column.key === 'action'">
          <Space>
            <Button
              type="link"
              size="small"
              @click="openEditName(record as ProductInfo)"
            >
              编辑名称
            </Button>
            <Button
              type="link"
              size="small"
              @click="openPriceConfig(record as ProductInfo)"
            >
              价格配置
            </Button>
          </Space>
        </template>
      </template>
    </Table>
  </ListPageLayout>

  <!-- 价格配置 Drawer -->
  <PriceConfigDrawer>
    <div v-if="priceForm" class="mb-4 text-sm text-neutral-500">
      产品：{{ priceForm.name }}（{{ specOf(priceForm)?.mode }}）
    </div>
    <Table
      :data-source="priceRows"
      :pagination="false"
      size="small"
      :columns="[
        { title: '计费方式', key: 'billingMode', width: 140 },
        { title: '价格', key: 'price', width: 160 },
        { title: '单位', key: 'unit', width: 120 },
        { title: '操作', key: 'op', width: 80 },
      ]"
    >
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'billingMode'">
          <Select
            v-model:value="record.billingMode"
            size="small"
            style="width: 110px"
            :options="[
              { label: '按量', value: '按量' },
              { label: '包月', value: '包月' },
              { label: '包年', value: '包年' },
            ]"
          />
        </template>
        <template v-else-if="column.key === 'price'">
          <InputNumber v-model:value="record.price" size="small" :min="0" />
        </template>
        <template v-else-if="column.key === 'unit'">{{ record.unit }}</template>
        <template v-else-if="column.key === 'op'">
          <Button
            type="link"
            size="small"
            danger
            @click="removePriceRow(index)"
          >
            删除
          </Button>
        </template>
      </template>
    </Table>
    <Button type="dashed" size="small" class="mt-3" @click="addPriceRow">
      + 新增数据
    </Button>
    <template #footer>
      <Space>
        <Button @click="priceDrawerApi.close()">取消</Button>
        <Button type="primary" @click="savePriceConfig">确认</Button>
      </Space>
    </template>
  </PriceConfigDrawer>

  <!-- 编辑名称 Modal -->
  <Modal
    v-model:open="editNameModalOpen"
    title="编辑产品名称"
    width="480px"
    @ok="saveEditName"
  >
    <Form layout="vertical">
      <FormItem label="产品编码">
        <Input :value="editNameForm.productCode" disabled />
      </FormItem>
      <FormItem label="产品名称" required>
        <Input v-model:value="editNameForm.name" placeholder="请输入产品名称" />
      </FormItem>
    </Form>
  </Modal>
</template>
