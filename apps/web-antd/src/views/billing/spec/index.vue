<script setup lang="ts">
import type {
  SpecCategory,
  SpecInfo,
  SpecMode,
  SpecPublishStatus,
} from '#/mock/spec';

import { computed, ref, watch } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import {
  Button,
  Form,
  FormItem,
  Input,
  InputNumber,
  Popconfirm,
  RadioButton,
  RadioGroup,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'ant-design-vue';

import ListPageLayout from '#/components/business/list-page-layout.vue';
import { GPU_MODEL_OPTIONS, memoryOfGpuModel } from '#/mock/gpu-models';
import { MOCK_SPECS } from '#/mock/spec';
import { showNotify, showWarning } from '#/utils/notify';

const rows = ref<SpecInfo[]>([...MOCK_SPECS]);

// GPU 型号下拉选项（预置型号，统一规格/节点写法）
const gpuModelOptions = GPU_MODEL_OPTIONS.map((o) => ({
  label: o.label,
  value: o.label,
}));

// === 筛选 ===
const filters = ref({
  name: '',
  category: undefined as SpecCategory | undefined,
  gpuModel: undefined as string | undefined,
  mode: undefined as SpecMode | undefined,
  status: undefined as SpecPublishStatus | undefined,
});

const categoryOptions: { label: string; value: SpecCategory }[] = [
  { label: '智算', value: '智算' },
  { label: '通算', value: '通算' },
];
const modeOptions: { label: string; value: SpecMode }[] = [
  { label: '独享', value: '独享' },
  { label: '共享', value: '共享' },
  { label: '整机', value: '整机' },
];
const statusOptions: { label: string; value: SpecPublishStatus }[] = [
  { label: '未发布', value: '未发布' },
  { label: '已发布', value: '已发布' },
];

const filteredRows = computed(() => {
  return rows.value.filter((r) => {
    const byName =
      !filters.value.name ||
      r.name.toLowerCase().includes(filters.value.name.toLowerCase()) ||
      r.specCode.toLowerCase().includes(filters.value.name.toLowerCase());
    const byCategory =
      !filters.value.category || r.category === filters.value.category;
    const byGpuModel =
      !filters.value.gpuModel || r.gpuModel === filters.value.gpuModel;
    const byMode = !filters.value.mode || r.mode === filters.value.mode;
    const byStatus =
      !filters.value.status || r.publishStatus === filters.value.status;
    return byName && byCategory && byGpuModel && byMode && byStatus;
  });
});

const resetFilters = () => {
  filters.value = {
    name: '',
    category: undefined,
    gpuModel: undefined,
    mode: undefined,
    status: undefined,
  };
};

// === 发布状态颜色 ===
const publishColor: Record<SpecPublishStatus, string> = {
  未发布: 'default',
  已发布: 'success',
};
const modeTagColor = (mode: SpecMode) => {
  if (mode === '独享') return 'blue';
  if (mode === '共享') return 'purple';
  return 'gold';
};

// === 表格列 ===
const columns = [
  {
    title: '#',
    key: 'index',
    width: 60,
    customRender: ({ index }: { index: number }) => index + 1,
  },
  { title: '规格名称', dataIndex: 'name', key: 'name', width: 180 },
  { title: '规格类型', dataIndex: 'category', key: 'category', width: 90 },
  { title: '算力卡型号', dataIndex: 'gpuModel', key: 'gpuModel', width: 180 },
  { title: '模式', dataIndex: 'mode', key: 'mode', width: 90 },
  { title: '显存', dataIndex: 'gpuMemory', key: 'gpuMemory', width: 90 },
  { title: 'CPU/内存', key: 'cpuMemory', width: 130 },
  { title: '发布状态', key: 'publish', width: 130 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 140, fixed: 'right' as const },
];

// === 新建/编辑规格抽屉 ===
const isEdit = ref(false);
const specForm = ref<SpecInfo>(emptyForm());

function emptyForm(): SpecInfo {
  return {
    id: 0,
    specCode: '',
    name: '',
    category: '智算',
    gpuModel: '',
    gpuCount: 1,
    gpuMemory: '',
    cpu: 0,
    memory: 0,
    systemDisk: '',
    dataDisk: '',
    mode: '独享',
    publishStatus: '未发布',
    createTime: '',
  };
}

const openCreate = () => {
  isEdit.value = false;
  specForm.value = emptyForm();
  specDrawerApi.open();
};

// 选 GPU 型号后自动带出显存（仅创建模式，避免编辑时覆盖已保存的自定义显存）
watch(
  () => specForm.value.gpuModel,
  (model) => {
    if (model && !isEdit.value) {
      specForm.value.gpuMemory = memoryOfGpuModel(model);
    }
  },
);

const openEdit = (record: SpecInfo) => {
  isEdit.value = true;
  specForm.value = { ...record };
  specDrawerApi.open();
};

const submitSpec = () => {
  const form = specForm.value;
  if (!form.name.trim()) {
    showWarning('请填写规格名称');
    return;
  }
  if (!form.gpuModel) {
    showWarning('请选择算力卡型号');
    return;
  }
  if (!form.cpu || !form.memory) {
    showWarning('请填写 CPU 核数和内存');
    return;
  }
  // 共享：卡数固定为 1
  if (form.mode === '共享') {
    form.gpuCount = 1;
  }
  // 整机：物理属性由节点决定，清空避免脏数据（只读从节点继承）
  if (form.mode === '整机') {
    form.gpuCount = 0;
    form.gpuMemory = '';
    form.cpu = 0;
    form.memory = 0;
    form.systemDisk = '';
    form.dataDisk = '';
  }

  if (isEdit.value) {
    const idx = rows.value.findIndex((r) => r.id === form.id);
    if (idx !== -1) rows.value[idx] = { ...form };
    showNotify(`规格 ${form.name} 已更新`);
  } else {
    let maxId = 0;
    for (const r of rows.value) {
      if (r.id > maxId) maxId = r.id;
    }
    const nextId = maxId + 1;
    const newSpec: SpecInfo = {
      ...form,
      id: nextId,
      specCode: `${form.gpuModel.replaceAll(' ', '-')}-${form.mode}-${form.gpuCount}-${form.cpu}核-${form.memory}GB`,
      createTime: new Date().toLocaleString('zh-CN'),
    };
    rows.value = [...rows.value, newSpec];
    showNotify(`规格 ${form.name} 已创建（未发布）`);
  }
  specDrawerApi.close();
};

// === 发布开关 ===
const togglePublish = (record: SpecInfo, checked: boolean) => {
  const next: SpecPublishStatus = checked ? '已发布' : '未发布';
  // 取消发布时，若已被产品引用应拦截（原型简化：仅提示）
  if (checked) {
    showNotify(`规格 ${record.name} 已发布，可被产品引用`);
  } else {
    showNotify(`规格 ${record.name} 已取消发布（若已被产品引用需先解除）`);
  }
  const idx = rows.value.findIndex((r) => r.id === record.id);
  if (idx !== -1) rows.value[idx] = { ...record, publishStatus: next };
};

// === 删除 ===
const deleteSpec = (record: SpecInfo) => {
  // 被产品引用的规格不可删（原型简化：已发布的提示需先取消发布）
  if (record.publishStatus === '已发布') {
    showWarning('该规格已发布，可能已被产品引用，请先取消发布再删除');
    return;
  }
  rows.value = rows.value.filter((r) => r.id !== record.id);
  showNotify(`规格 ${record.name} 已删除`);
};

const [SpecDrawer, specDrawerApi] = useVbenDrawer({
  contentClass: 'p-6',
  footerClass: 'px-6 py-4',
  class: 'w-[460px]!',
  title: '新增/编辑规格',
});

const formatCpuMemory = (r: SpecInfo) => `${r.cpu}核 / ${r.memory}GB`;
</script>

<template>
  <ListPageLayout>
    <template #filters>
      <div class="flex flex-wrap items-center gap-4">
        <Input
          v-model:value="filters.name"
          allow-clear
          placeholder="规格名称/编码"
          style="width: 220px"
        />
        <Select
          v-model:value="filters.category"
          allow-clear
          placeholder="规格类型"
          style="width: 140px"
          :options="categoryOptions"
        />
        <Select
          v-model:value="filters.gpuModel"
          allow-clear
          placeholder="算力卡型号"
          style="width: 180px"
          :options="gpuModelOptions"
        />
        <Select
          v-model:value="filters.mode"
          allow-clear
          placeholder="GPU模式"
          style="width: 120px"
          :options="modeOptions"
        />
        <Select
          v-model:value="filters.status"
          allow-clear
          placeholder="状态"
          style="width: 120px"
          :options="statusOptions"
        />
      </div>
    </template>
    <template #filterActions>
      <Button type="primary" @click="() => {}">筛选</Button>
      <Button @click="resetFilters">重置</Button>
    </template>
    <template #toolbar>
      <Button type="primary" @click="openCreate">+ 新增规格</Button>
    </template>

    <Table
      row-key="id"
      :columns="columns"
      :data-source="filteredRows"
      :pagination="{ pageSize: 10, showSizeChanger: true }"
      :scroll="{ x: 1300 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'cpuMemory'">
          {{ formatCpuMemory(record as SpecInfo) }}
        </template>
        <template v-else-if="column.key === 'mode'">
          <Tag :color="modeTagColor(record.mode)">{{ record.mode }}</Tag>
        </template>
        <template v-else-if="column.key === 'publish'">
          <Tooltip
            v-if="record.publishStatus === '未发布'"
            title="发布后可被产品引用"
          >
            <Switch
              :checked="record.publishStatus === '已发布'"
              size="small"
              @change="(v) => togglePublish(record as SpecInfo, v as boolean)"
            />
          </Tooltip>
          <Switch
            v-else
            :checked="true"
            size="small"
            @change="(v) => togglePublish(record as SpecInfo, v as boolean)"
          />
          <Tag
            :color="publishColor[(record as SpecInfo).publishStatus]"
            class="ml-2"
          >
            {{ record.publishStatus }}
          </Tag>
        </template>
        <template v-else-if="column.key === 'action'">
          <Space>
            <Button
              type="link"
              size="small"
              @click="openEdit(record as SpecInfo)"
            >
              编辑
            </Button>
            <Popconfirm
              title="确认删除该规格？"
              @confirm="deleteSpec(record as SpecInfo)"
            >
              <Button type="link" size="small" danger>删除</Button>
            </Popconfirm>
          </Space>
        </template>
      </template>
    </Table>

    <SpecDrawer>
      <Form layout="vertical">
        <FormItem label="规格类型" required>
          <RadioGroup v-model:value="specForm.category" button-style="solid">
            <RadioButton value="智算">智算</RadioButton>
            <RadioButton value="通算">通算</RadioButton>
          </RadioGroup>
        </FormItem>
        <FormItem label="算力卡型号" required>
          <Select
            v-model:value="specForm.gpuModel"
            placeholder="选择算力卡型号"
            :options="gpuModelOptions"
          />
        </FormItem>
        <FormItem label="规格名称">
          <Input v-model:value="specForm.name" placeholder="如 A100单卡容器" />
        </FormItem>
        <FormItem label="模式" required>
          <Select v-model:value="specForm.mode" :options="modeOptions" />
        </FormItem>
        <FormItem v-if="specForm.mode !== '整机'" label="显存">
          <Input
            v-model:value="specForm.gpuMemory"
            placeholder="选型号后自动带出"
          />
        </FormItem>
        <FormItem v-if="specForm.mode === '独享'" label="GPU 卡数" required>
          <InputNumber v-model:value="specForm.gpuCount" :min="1" :max="8" />
        </FormItem>
        <FormItem v-if="specForm.mode !== '整机'" label="CPU 核数" required>
          <InputNumber v-model:value="specForm.cpu" :min="1" addon-after="核" />
        </FormItem>
        <FormItem v-if="specForm.mode !== '整机'" label="内存" required>
          <InputNumber
            v-model:value="specForm.memory"
            :min="1"
            addon-after="GB"
          />
        </FormItem>
        <FormItem v-if="specForm.mode !== '整机'" label="系统盘">
          <Input v-model:value="specForm.systemDisk" placeholder="如 40GB" />
        </FormItem>
        <FormItem v-if="specForm.mode !== '整机'" label="数据盘">
          <Input v-model:value="specForm.dataDisk" placeholder="如 50GB" />
        </FormItem>
        <div
          v-if="specForm.mode === '整机'"
          class="rounded bg-neutral-50 p-3 text-xs text-neutral-400"
        >
          整机模式的物理属性（卡数/显存/CPU/内存/磁盘）只读从匹配裸金属节点继承，不可手填。
        </div>
      </Form>
      <template #footer>
        <div class="flex justify-end gap-3">
          <Button @click="specDrawerApi.close()">取消</Button>
          <Button type="primary" @click="submitSpec">
            {{ isEdit ? '保存' : '创建' }}
          </Button>
        </div>
      </template>
    </SpecDrawer>
  </ListPageLayout>
</template>
