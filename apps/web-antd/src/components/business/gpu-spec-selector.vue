<script setup lang="ts">
import { computed, ref } from 'vue';

import { Button, Input, Modal, Select, Space, Table } from 'ant-design-vue';

import {
  findGpuSpecOption,
  getAvailableGpuSpecOptions,
} from '#/utils/resource-options';
import type { GpuSpecOption } from '#/utils/resource-options';

const props = withDefaults(
  defineProps<{
    gpuCount?: number;
    modelValue?: string;
  }>(),
  {
    gpuCount: 1,
    modelValue: undefined,
  },
);

const emit = defineEmits<{
  'selected-change': [value: GpuSpecOption | undefined];
  'update:modelValue': [value: string | undefined];
}>();

const modalOpen = ref(false);
const keyword = ref('');
const resourceMode = ref<string>();

const options = computed(() => getAvailableGpuSpecOptions());
const selectedOption = computed(() => findGpuSpecOption(props.modelValue));
const filteredOptions = computed(() => {
  return options.value.filter((item) => {
    const text = `${item.nodeName} ${item.ipAddress} ${item.gpuModel} ${item.resourceMode} ${item.clusterName}`;
    return (
      (!keyword.value ||
        text.toLowerCase().includes(keyword.value.toLowerCase())) &&
      (!resourceMode.value || item.resourceMode === resourceMode.value)
    );
  });
});

const resourceModeOptions = computed(() =>
  Array.from(new Set(options.value.map((item) => item.resourceMode))).map(
    (value) => ({
      label: value,
      value,
    }),
  ),
);

const columns = [
  { title: 'GPU型号', dataIndex: 'gpuModel', key: 'gpuModel', width: 200 },
  {
    title: '集群名称',
    dataIndex: 'clusterName',
    key: 'clusterName',
    width: 120,
  },
  { title: '单卡显存', dataIndex: 'gpuMemory', key: 'gpuMemory', width: 96 },
  {
    title: '可用数量',
    dataIndex: 'availableGpu',
    key: 'availableGpu',
    width: 88,
  },
  { title: 'CPU', dataIndex: 'cpu', key: 'cpu', width: 72 },
  { title: '内存', dataIndex: 'memory', key: 'memory', width: 80 },
  { title: '系统盘', dataIndex: 'systemDisk', key: 'systemDisk', width: 80 },
  { title: '数据盘', dataIndex: 'dataDisk', key: 'dataDisk', width: 80 },
  { title: '基础价格', dataIndex: 'unitPrice', key: 'unitPrice', width: 112 },
  { title: '操作', key: 'action', width: 72 },
];

function handleChange(value: any) {
  const nextValue = value === undefined ? undefined : String(value);
  emit('update:modelValue', nextValue);
  emit('selected-change', findGpuSpecOption(nextValue));
}

function selectOption(record: GpuSpecOption) {
  handleChange(record.value);
  modalOpen.value = false;
}

function resetFilters() {
  keyword.value = '';
  resourceMode.value = undefined;
}
</script>

<template>
  <div class="fn-gpu-spec-selector">
    <div class="flex items-center gap-2">
      <Input
        readonly
        class="flex-1"
        :value="selectedOption ? selectedOption.gpuModel : ''"
        placeholder="请选择资源规格"
        @click="modalOpen = true"
      />
    </div>

    <Modal
      v-model:open="modalOpen"
      width="1080px"
      title="选择资源规格"
      :footer="null"
      destroy-on-close
    >
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <Space wrap>
            <Input
              v-model:value="keyword"
              allow-clear
              placeholder="搜索GPU型号/集群/节点/IP"
              style="width: 220px"
            />
            <Select
              v-model:value="resourceMode"
              allow-clear
              placeholder="资源模式"
              style="width: 140px"
              :options="resourceModeOptions"
            />
          </Space>
          <Space>
            <Button type="primary">筛选</Button>
            <Button @click="resetFilters">重置</Button>
          </Space>
        </div>

        <Table
          row-key="value"
          size="middle"
          :columns="columns"
          :data-source="filteredOptions"
          :pagination="false"
          :scroll="{ y: 420 }"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'gpuModel'">
              <div class="flex flex-col">
                <span class="font-medium text-slate-800">{{
                  record.gpuModel
                }}</span>
                <span class="text-xs text-gray-400">{{
                  record.resourceMode
                }}</span>
              </div>
            </template>
            <template v-else-if="column.key === 'availableGpu'">
              <span
                :class="
                  record.availableGpu < gpuCount
                    ? 'font-semibold text-red-500'
                    : 'font-semibold text-green-600'
                "
              >
                {{ record.availableGpu }}
              </span>
            </template>
            <template v-else-if="column.key === 'gpuMemory'">
              {{ record.gpuMemory }}
            </template>
            <template v-else-if="column.key === 'cpu'">
              {{ record.cpu }} 核
            </template>
            <template v-else-if="column.key === 'memory'">
              {{ record.memory }} GiB
            </template>
            <template v-else-if="column.key === 'unitPrice'">
              ¥{{ Number(record.unitPrice || 0).toFixed(2) }}/卡时
            </template>
            <template v-else-if="column.key === 'action'">
              <Button
                type="link"
                size="small"
                :disabled="record.availableGpu < gpuCount"
                @click="selectOption(record as GpuSpecOption)"
              >
                选择
              </Button>
            </template>
          </template>
        </Table>
      </div>
    </Modal>
  </div>
</template>
