<script setup lang="ts">
import type { SpecInfo } from '#/mock/spec';
import type { UserResourceInfo } from '#/mock/user-resource';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  Button,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
} from 'ant-design-vue';

import ListPageLayout from '#/components/business/list-page-layout.vue';
import { specById } from '#/mock/spec';
import {
  deleteResource as deleteResourceFromMock,
  MOCK_USER_RESOURCES,
} from '#/mock/user-resource';
import { showNotify } from '#/utils/notify';

import CreateInstanceDrawer from './CreateInstanceDrawer.vue';
import ResourceDetailDrawer from './ResourceDetailDrawer.vue';

const router = useRouter();

const rows = ref<UserResourceInfo[]>([...MOCK_USER_RESOURCES]);

// === 筛选 ===
const filters = ref({
  name: '',
  useStatus: undefined as string | undefined,
});

const filteredRows = computed(() =>
  rows.value.filter((r) => {
    const byName =
      !filters.value.name ||
      r.id.toLowerCase().includes(filters.value.name.toLowerCase()) ||
      r.gpuModel.toLowerCase().includes(filters.value.name.toLowerCase());
    const byStatus =
      !filters.value.useStatus || r.useStatus === filters.value.useStatus;
    return byName && byStatus;
  }),
);

const resetFilters = () => {
  filters.value = { name: '', useStatus: undefined };
};

// 通过 specId 查询规格
const specOfResource = (r: UserResourceInfo): SpecInfo | undefined =>
  specById(r.specId);

// 从字符串解析数字部分（如 "40GB" → 40）
const parseNum = (s: string): number => {
  const m = s.match(/\d+/);
  return m ? Number(m[0]) : 0;
};

// 格式化"总量 (单卡规格 x 卡数)"
const fmtSpec = (single: string, count: number): string => {
  const total = parseNum(single) * count;
  const unit = single.replace(/\d+/, '') || '';
  return `${total}${unit} (${single} x ${count})`;
};

// 规格摘要：6 项，每项"总量 (单卡规格 x 卡数)"格式
const specSummary = (
  r: UserResourceInfo,
): Array<{ label: string; value: string }> => {
  const spec = specOfResource(r);
  const count = r.gpuCount;
  const gpuMemory = spec?.gpuMemory ?? '80GB';
  const systemDisk = spec?.systemDisk ?? '40GB';
  const dataDisk = spec?.dataDisk ?? '50GB';
  return [
    { label: 'GPU', value: `${count}卡` },
    { label: '显存', value: fmtSpec(gpuMemory, count) },
    { label: 'CPU', value: fmtSpec(`${r.cpu ?? 15}核`, count) },
    { label: '内存', value: fmtSpec(`${r.memory ?? 248}GB`, count) },
    { label: '系统盘', value: fmtSpec(systemDisk, count) },
    { label: '数据盘', value: fmtSpec(dataDisk, count) },
  ];
};

const columns = [
  { title: '资源名称', dataIndex: 'id', key: 'id', width: 180 },
  { title: '规格', key: 'spec', width: 420 },
  { title: '使用状态', key: 'useStatus', width: 100 },
  { title: '使用情况', key: 'usage', width: 200 },
  {
    title: '下单时间',
    dataIndex: 'purchaseTime',
    key: 'purchaseTime',
    width: 160,
  },
  { title: '操作', key: 'action', width: 220, fixed: 'right' as const },
];

// === 创建实例抽屉 ===
const createDrawerOpen = ref(false);
const selectedResource = ref<null | UserResourceInfo>(null);

const openCreateDrawer = (r: UserResourceInfo) => {
  if (r.useStatus === '已占用') return;
  selectedResource.value = r;
  createDrawerOpen.value = true;
};

const handleInstanceCreated = () => {
  // 刷新列表
  rows.value = [...MOCK_USER_RESOURCES];
};

// === 详情抽屉 ===
const detailDrawerOpen = ref(false);
const selectedDetailResource = ref<null | UserResourceInfo>(null);

const openDetailDrawer = (r: UserResourceInfo) => {
  selectedDetailResource.value = r;
  detailDrawerOpen.value = true;
};

// === 删除资源 ===
const deleteResource = (r: UserResourceInfo) => {
  deleteResourceFromMock(r.id);
  rows.value = [...MOCK_USER_RESOURCES];
  showNotify(`资源 ${r.id} 已删除，回到市场可售`);
};

// === 租用新资源 ===
const rentNewResource = () => {
  router.push('/portal/market');
};
</script>

<template>
  <ListPageLayout>
    <template #filters>
      <div class="flex flex-wrap items-center gap-4">
        <Input
          v-model:value="filters.name"
          allow-clear
          placeholder="请输入资源名称"
          style="width: 220px"
        />
        <Select
          v-model:value="filters.useStatus"
          allow-clear
          placeholder="资源状态"
          style="width: 140px"
          :options="[
            { label: '空闲', value: '空闲' },
            { label: '已占用', value: '已占用' },
          ]"
        />
      </div>
    </template>
    <template #filterActions>
      <Button type="primary">查询</Button>
      <Button @click="resetFilters">重置</Button>
    </template>
    <template #toolbar>
      <Button type="primary" @click="rentNewResource">租用新资源</Button>
    </template>

    <Table
      row-key="id"
      :columns="columns"
      :data-source="filteredRows"
      :pagination="{ pageSize: 10, showSizeChanger: true }"
      :scroll="{ x: 1300 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'spec'">
          <div class="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
            <div
              v-for="item in specSummary(record as UserResourceInfo)"
              :key="item.label"
              class="flex items-center justify-between border-b border-dashed border-gray-100 pb-0.5"
            >
              <span class="text-neutral-400">{{ item.label }}</span>
              <span class="font-medium text-neutral-700">{{ item.value }}</span>
            </div>
          </div>
        </template>
        <template v-else-if="column.key === 'useStatus'">
          <Tag
            :color="
              (record as UserResourceInfo).useStatus === '空闲'
                ? 'default'
                : 'processing'
            "
          >
            {{ (record as UserResourceInfo).useStatus }}
          </Tag>
        </template>
        <template v-else-if="column.key === 'usage'">
          计费方式: {{ (record as UserResourceInfo).billingMode }}<br />
          运行时长: {{ (record as UserResourceInfo).runtime }}
        </template>
        <template v-else-if="column.key === 'action'">
          <Space>
            <Button
              type="link"
              size="small"
              :disabled="(record as UserResourceInfo).useStatus === '已占用'"
              @click="openCreateDrawer(record as UserResourceInfo)"
            >
              创建实例
            </Button>
            <Button
              type="link"
              size="small"
              @click="openDetailDrawer(record as UserResourceInfo)"
            >
              详情
            </Button>
            <Tooltip
              v-if="(record as UserResourceInfo).useStatus === '已占用'"
              title="已占用的资源无法删除，请先停止实例"
            >
              <Button type="link" size="small" danger disabled>删除</Button>
            </Tooltip>
            <Popconfirm
              v-else
              title="确认删除该资源？删除后回到市场可售"
              @confirm="deleteResource(record as UserResourceInfo)"
            >
              <Button type="link" size="small" danger>删除</Button>
            </Popconfirm>
          </Space>
        </template>
      </template>
    </Table>

    <!-- 创建实例抽屉 -->
    <CreateInstanceDrawer
      v-model:open="createDrawerOpen"
      :resource="selectedResource"
      @created="handleInstanceCreated"
    />

    <!-- 详情抽屉 -->
    <ResourceDetailDrawer
      v-model:open="detailDrawerOpen"
      :resource="selectedDetailResource"
    />
  </ListPageLayout>
</template>
