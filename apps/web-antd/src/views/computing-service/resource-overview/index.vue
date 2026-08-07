<script setup lang="ts">
import { computed, ref } from 'vue';

import {
  Button,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import ListPageLayout from '#/components/business/list-page-layout.vue';
import { clusterById } from '#/mock/cluster';
import { driverVersionOfKey } from '#/mock/gpu-models';
import {
  MOCK_USER_RESOURCES,
  type UserResourceInfo,
} from '#/mock/user-resource';
import { showNotify } from '#/utils/notify';

const rows = ref<UserResourceInfo[]>([...MOCK_USER_RESOURCES]);

// === 筛选 ===
const filters = ref({
  name: '',
  billingMode: undefined as string | undefined,
});

const filteredRows = computed(() =>
  rows.value.filter((r) => {
    const byName =
      !filters.value.name ||
      r.id.toLowerCase().includes(filters.value.name.toLowerCase()) ||
      r.gpuModel.toLowerCase().includes(filters.value.name.toLowerCase());
    const byBill =
      !filters.value.billingMode || r.billingMode === filters.value.billingMode;
    return byName && byBill;
  }),
);

const resetFilters = () => {
  filters.value = { name: '', billingMode: undefined };
};

// 规格摘要（取自规格字段，冗余存于 resource）
const specSummary = (r: UserResourceInfo) =>
  [
    `显存: ${r.gpuModel.includes('H200') ? '141GB' : '80GB'}`,
    `GPU卡数: ${r.gpuCount}`,
    `CPU: ${r.cpu ?? 15}核`,
    `内存: ${r.memory ?? 248}GB`,
    `驱动: ${driverVersionOfKey(r.gpuModel.replace(/^NVIDIA /, '').replace(/-.*$/, '')) || '550.144.03+'}`,
  ].join('  ');

const clusterName = (r: UserResourceInfo) =>
  clusterById(r.clusterId)?.name ?? '-';

const columns = [
  { title: '资源ID/名称', dataIndex: 'id', key: 'id', width: 180 },
  { title: '规格', key: 'spec', width: 360 },
  { title: '使用状态', key: 'useStatus', width: 100 },
  { title: '使用情况', key: 'usage', width: 200 },
  { title: '购买时间', dataIndex: 'purchaseTime', key: 'purchaseTime', width: 130 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' as const },
];

// 创建实例（原型简化：改状态+提示）
const createInstance = (r: UserResourceInfo) => {
  const idx = rows.value.findIndex((x) => x.id === r.id);
  if (idx >= 0) rows.value[idx] = { ...r, useStatus: '使用中' };
  showNotify(`已为资源 ${r.id} 创建实例（进入容器实例/虚拟机裸金属列表）`);
};

const deleteResource = (r: UserResourceInfo) => {
  rows.value = rows.value.filter((x) => x.id !== r.id);
  showNotify(`资源 ${r.id} 已删除，回到市场可售`);
};

const openDetail = (r: UserResourceInfo) => {
  showNotify(`资源 ${r.id} 详情：${specSummary(r)}，集群 ${clusterName(r)}`);
};
</script>

<template>
  <ListPageLayout>
    <template #filters>
      <div class="flex flex-wrap items-center gap-4">
        <Input
          v-model:value="filters.name"
          allow-clear
          placeholder="资源ID/名称"
          style="width: 220px"
        />
        <Select
          v-model:value="filters.billingMode"
          allow-clear
          placeholder="付费方式"
          style="width: 140px"
          :options="[
            { label: '按量', value: '按量' },
            { label: '包月', value: '包月' },
            { label: '包年', value: '包年' },
          ]"
        />
      </div>
    </template>
    <template #filterActions>
      <Button type="primary">查询</Button>
      <Button @click="resetFilters">重置</Button>
    </template>

    <Table
      row-key="id"
      :columns="columns"
      :data-source="filteredRows"
      :pagination="{ pageSize: 10, showSizeChanger: true }"
      :scroll="{ x: 1200 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'spec'">
          <div class="text-xs leading-relaxed text-neutral-600">
            {{ specSummary(record as UserResourceInfo) }}
          </div>
        </template>
        <template v-else-if="column.key === 'useStatus'">
          <Tag :color="(record as UserResourceInfo).useStatus === '空闲' ? 'default' : 'processing'">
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
              v-if="(record as UserResourceInfo).useStatus === '空闲'"
              type="link"
              size="small"
              @click="createInstance(record as UserResourceInfo)"
            >
              创建实例
            </Button>
            <Button type="link" size="small" @click="openDetail(record as UserResourceInfo)">
              详情
            </Button>
            <Popconfirm
              title="确认删除该资源？删除后回到市场可售"
              @confirm="deleteResource(record as UserResourceInfo)"
            >
              <Button type="link" size="small" danger>删除</Button>
            </Popconfirm>
          </Space>
        </template>
      </template>
    </Table>
  </ListPageLayout>
</template>
