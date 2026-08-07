<script setup lang="ts">
import type { InstanceInfo } from '#/mock/instance';

import { computed, ref } from 'vue';

import { Button, Input, Select, Space, Table, Tag } from 'ant-design-vue';

import ListPageLayout from '#/components/business/list-page-layout.vue';
import { MOCK_INSTANCES } from '#/mock/instance';
import { showNotify } from '#/utils/notify';

const rows = ref<InstanceInfo[]>(
  [...MOCK_INSTANCES].filter((i) => i.type === '容器实例'),
);

const filters = ref({ name: '', status: undefined as string | undefined });

const filteredRows = computed(() =>
  rows.value.filter((r) => {
    const byName =
      !filters.value.name ||
      r.id.toLowerCase().includes(filters.value.name.toLowerCase());
    const byStatus = !filters.value.status || r.status === filters.value.status;
    return byName && byStatus;
  }),
);

const resetFilters = () => {
  filters.value = { name: '', status: undefined };
};

const statusColor: Record<string, string> = {
  运行中: 'processing',
  已停止: 'default',
  异常: 'error',
};

const columns = [
  { title: '实例ID/名称', dataIndex: 'id', key: 'id', width: 180 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: 'IP', dataIndex: 'ip', key: 'ip', width: 140 },
  {
    title: '产品名称',
    dataIndex: 'productName',
    key: 'productName',
    width: 200,
  },
  { title: '使用情况', dataIndex: 'usage', key: 'usage', width: 200 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 160, fixed: 'right' as const },
];

const stopInstance = (r: InstanceInfo) => {
  const idx = rows.value.findIndex((x) => x.id === r.id);
  if (idx !== -1) rows.value[idx] = { ...r, status: '已停止', usage: '已停止' };
  showNotify(`实例 ${r.id} 已停止`);
};

// T065: 实例上创建任务入口（原型简化：仅提示，跳转任务创建页留待后续）
const createTask = (r: InstanceInfo) => {
  showNotify(
    `在实例 ${r.id} 上创建训练/推理任务（原型简化，任务创建页留待后续）`,
  );
};
</script>

<template>
  <ListPageLayout>
    <template #filters>
      <div class="flex flex-wrap items-center gap-4">
        <Input
          v-model:value="filters.name"
          allow-clear
          placeholder="实例ID/名称"
          style="width: 220px"
        />
        <Select
          v-model:value="filters.status"
          allow-clear
          placeholder="状态"
          style="width: 140px"
          :options="[
            { label: '运行中', value: '运行中' },
            { label: '已停止', value: '已停止' },
            { label: '异常', value: '异常' },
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
        <template v-if="column.key === 'status'">
          <Tag
            :color="statusColor[(record as InstanceInfo).status] ?? 'default'"
          >
            {{ (record as InstanceInfo).status }}
          </Tag>
        </template>
        <template v-else-if="column.key === 'action'">
          <Space>
            <Button type="link" size="small">详情</Button>
            <Button
              v-if="(record as InstanceInfo).status === '运行中'"
              type="link"
              size="small"
              @click="createTask(record as InstanceInfo)"
            >
              创建任务
            </Button>
            <Button
              v-if="(record as InstanceInfo).status === '运行中'"
              type="link"
              size="small"
              danger
              @click="stopInstance(record as InstanceInfo)"
            >
              停止
            </Button>
          </Space>
        </template>
      </template>
    </Table>
  </ListPageLayout>
</template>
