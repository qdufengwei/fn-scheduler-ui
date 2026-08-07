<script setup lang="ts">
import type { InstanceInfo } from '#/mock/instance';
import type { UserResourceInfo } from '#/mock/user-resource';

import { computed } from 'vue';

import { Divider, Drawer, Table } from 'ant-design-vue';

import { clusterById } from '#/mock/cluster';
import { disksByResourceId } from '#/mock/disk';
import { archOfGpuModel, driverVersionOfKey } from '#/mock/gpu-models';
import { MOCK_INSTANCES } from '#/mock/instance';
import { specById } from '#/mock/spec';

const props = defineProps<{
  open: boolean;
  resource: null | UserResourceInfo;
}>();

defineEmits<{
  (e: 'update:open', value: boolean): void;
}>();

// === 基本信息 ===
const basicInfo = computed(() => {
  if (!props.resource) return [];
  const r = props.resource;
  const cluster = clusterById(r.clusterId);
  const spec = specById(r.specId);
  return [
    { label: '算力ID', value: r.id },
    { label: '算力名称', value: r.gpuModel },
    { label: '区域', value: cluster?.name ?? '-' },
    { label: 'GPU模式', value: spec?.mode ?? '-' },
  ];
});

// === 规格信息 ===
const specInfo = computed(() => {
  if (!props.resource) return [];
  const r = props.resource;
  const spec = specById(r.specId);
  return [
    { label: '显存', value: spec?.gpuMemory ?? '80GB' },
    { label: 'GPU型号', value: r.gpuModel },
    { label: '内存', value: `${r.memory ?? 248}GB` },
    { label: 'GPU数量', value: r.gpuCount },
    { label: 'CPU架构', value: archOfGpuModel(r.gpuModel) },
    { label: '系统盘', value: spec?.systemDisk ?? '-' },
    { label: 'CPU核数', value: r.cpu ?? 15 },
    { label: '数据盘', value: spec?.dataDisk ?? '-' },
    {
      label: '驱动',
      value:
        driverVersionOfKey(
          r.gpuModel.replace(/^NVIDIA /, '').replace(/-.*$/, ''),
        ) || '550.144.03+',
    },
  ];
});

// === 计费信息 ===
const billingInfo = computed(() => {
  if (!props.resource) return [];
  const r = props.resource;
  return [
    { label: '资源购买时间', value: r.purchaseTime },
    { label: '计费方式', value: r.billingMode },
  ];
});

// === 我的硬盘 ===
const diskColumns = [
  { title: '标识', dataIndex: 'id', key: 'id' },
  { title: '存储目录', dataIndex: 'mountPath', key: 'mountPath' },
  { title: '容量', dataIndex: 'capacity', key: 'capacity' },
];

const disks = computed(() => {
  if (!props.resource) return [];
  return disksByResourceId(props.resource.id);
});

// === 使用记录 ===
const usageColumns = [
  { title: '名称', dataIndex: 'id', key: 'id', width: 140 },
  { title: 'ID', dataIndex: 'id', key: 'id2', width: 140 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: 'IP', dataIndex: 'ip', key: 'ip', width: 120 },
  { title: '运行时长', dataIndex: 'runtime', key: 'runtime', width: 120 },
  {
    title: '账单金额(元)',
    dataIndex: 'billAmount',
    key: 'billAmount',
    width: 120,
  },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
];

const usageRecords = computed<InstanceInfo[]>(() => {
  if (!props.resource) return [];
  const { id } = props.resource;
  return MOCK_INSTANCES.filter((i) => i.resourceId === id);
});
</script>

<template>
  <Drawer
    :open="props.open"
    title="资源详情"
    :width="680"
    @update:open="$emit('update:open', $event)"
  >
    <div v-if="props.resource" class="space-y-0">
      <!-- 区块1：基本信息 -->
      <h4 class="text-base font-medium mb-3">基本信息</h4>
      <div class="grid grid-cols-2 gap-y-2 gap-x-4">
        <div
          v-for="field in basicInfo"
          :key="field.label"
          class="flex py-1.5 border-b border-gray-50"
        >
          <div class="w-24 shrink-0 text-sm text-gray-500">
            {{ field.label }}
          </div>
          <div class="flex-1 text-sm text-gray-900">{{ field.value }}</div>
        </div>
      </div>

      <Divider class="my-3" />

      <!-- 区块2：规格信息 -->
      <h4 class="text-base font-medium mb-3">规格信息</h4>
      <div class="grid grid-cols-2 gap-y-2 gap-x-4">
        <div
          v-for="field in specInfo"
          :key="field.label"
          class="flex py-1.5 border-b border-gray-50"
        >
          <div class="w-24 shrink-0 text-sm text-gray-500">
            {{ field.label }}
          </div>
          <div class="flex-1 text-sm text-gray-900">{{ field.value }}</div>
        </div>
      </div>

      <Divider class="my-3" />

      <!-- 区块3：计费信息 -->
      <h4 class="text-base font-medium mb-3">计费信息</h4>
      <div class="grid grid-cols-2 gap-y-2 gap-x-4">
        <div
          v-for="field in billingInfo"
          :key="field.label"
          class="flex py-1.5 border-b border-gray-50"
        >
          <div class="w-28 shrink-0 text-sm text-gray-500">
            {{ field.label }}
          </div>
          <div class="flex-1 text-sm text-gray-900">{{ field.value }}</div>
        </div>
      </div>

      <Divider class="my-3" />

      <!-- 区块4：我的硬盘 -->
      <h4 class="text-base font-medium mb-3">我的硬盘</h4>
      <Table
        :data-source="disks"
        :columns="diskColumns"
        :pagination="false"
        size="small"
        row-key="id"
      />

      <Divider class="my-3" />

      <!-- 区块5：使用记录 -->
      <h4 class="text-base font-medium mb-3">使用记录</h4>
      <Table
        :data-source="usageRecords"
        :columns="usageColumns"
        :pagination="false"
        size="small"
        row-key="id"
        :scroll="{ x: 880 }"
      />
    </div>
  </Drawer>
</template>
