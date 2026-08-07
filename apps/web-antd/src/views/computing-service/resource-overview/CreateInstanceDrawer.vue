<script setup lang="ts">
import type { UserResourceInfo } from '#/mock/user-resource';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  Button,
  Cascader,
  Divider,
  Drawer,
  Radio,
  Select,
  Space,
  Switch,
} from 'ant-design-vue';

import { clusterById } from '#/mock/cluster';
import { createInstanceFromResource } from '#/mock/instance';
import { specById } from '#/mock/spec';
import { markResourceInUse } from '#/mock/user-resource';
import { showNotify } from '#/utils/notify';

const props = defineProps<{
  open: boolean;
  resource: null | UserResourceInfo;
}>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'created'): void;
}>();

const router = useRouter();

// 数据盘类型
const diskType = ref<string | undefined>(undefined);
// 数据盘容量
const diskCapacity = ref<number>(1000);
// 镜像类型
const imageType = ref<string>('base');
// 镜像选择（级联：[框架, 版本, Python版本, CUDA版本]）
const imageCascade = ref<string[]>(['PyTorch', '2.10.0', '3.12', '12.6']);
// 智能管控
const smartControl = ref<boolean>(false);

// 基础镜像级联选项
const baseCascadeOptions = [
  {
    label: 'PyTorch',
    value: 'PyTorch',
    children: [
      {
        label: '2.10.0',
        value: '2.10.0',
        children: [
          {
            label: '3.12',
            value: '3.12',
            children: [{ label: '12.6', value: '12.6' }],
          },
        ],
      },
      {
        label: '2.8.0',
        value: '2.8.0',
        children: [
          {
            label: '3.10',
            value: '3.10',
            children: [{ label: '12.1', value: '12.1' }],
          },
        ],
      },
      {
        label: '2.9.1',
        value: '2.9.1',
        children: [
          {
            label: '3.11',
            value: '3.11',
            children: [{ label: '12.4', value: '12.4' }],
          },
        ],
      },
    ],
  },
  {
    label: 'TensorFlow',
    value: 'TensorFlow',
    children: [
      {
        label: '2.14.0',
        value: '2.14.0',
        children: [
          {
            label: '3.10',
            value: '3.10',
            children: [{ label: '12.1', value: '12.1' }],
          },
        ],
      },
    ],
  },
  {
    label: 'PaddlePaddle',
    value: 'PaddlePaddle',
    children: [
      {
        label: '2.6.0',
        value: '2.6.0',
        children: [
          {
            label: '3.10',
            value: '3.10',
            children: [{ label: '12.0', value: '12.0' }],
          },
        ],
      },
    ],
  },
  {
    label: 'vLLM',
    value: 'vLLM',
    children: [
      {
        label: '0.6.3',
        value: '0.6.3',
        children: [
          {
            label: '3.10',
            value: '3.10',
            children: [{ label: '12.1', value: '12.1' }],
          },
        ],
      },
    ],
  },
];

// 规格信息
const spec = computed(() => {
  if (!props.resource) return null;
  return specById(props.resource.specId);
});

const cluster = computed(() => {
  if (!props.resource) return null;
  return clusterById(props.resource.clusterId);
});

const clusterOffline = computed(() => {
  return cluster.value?.status === '离线';
});

const canSubmit = computed(() => {
  return !clusterOffline.value;
});

// 关闭抽屉
const handleClose = () => {
  emit('update:open', false);
  diskType.value = undefined;
  diskCapacity.value = 1000;
  imageType.value = 'base';
  imageCascade.value = ['PyTorch', '2.10.0', '3.12', '12.6'];
  smartControl.value = false;
};

// 确认创建
const handleSubmit = () => {
  if (!props.resource || !canSubmit.value) return;

  markResourceInUse(props.resource.id);
  const instance = createInstanceFromResource(props.resource);

  showNotify(`实例 ${instance.id} 创建成功`);

  handleClose();
  emit('created');

  const targetPath =
    instance.type === '虚拟机裸金属'
      ? '/user-resource/bare-metal'
      : '/user-resource/container-instance';
  router.push(targetPath);
};
</script>

<template>
  <Drawer
    :open="props.open"
    title="创建实例"
    :width="560"
    @update:open="$emit('update:open', $event)"
  >
    <div v-if="props.resource && spec" class="space-y-0">
      <!-- 集群离线提示 -->
      <div
        v-if="clusterOffline"
        class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800 mb-4"
      >
        集群当前离线，无法创建实例
      </div>

      <!-- 区块1：基本信息 -->
      <h4 class="text-base font-medium mb-3">基本信息</h4>
      <div class="grid grid-cols-2 gap-y-2 gap-x-4 bg-gray-50 rounded-lg p-4">
        <div class="flex">
          <span class="w-24 text-sm text-gray-500 shrink-0">计费方式</span>
          <span class="text-sm text-gray-900">{{
            props.resource.billingMode === '按量'
              ? '按量计费'
              : props.resource.billingMode
          }}</span>
        </div>
        <div class="flex">
          <span class="w-24 text-sm text-gray-500 shrink-0">选址地区</span>
          <span class="text-sm text-gray-900">{{ cluster?.name ?? '-' }}</span>
        </div>
      </div>

      <Divider class="my-3" />

      <!-- 区块2：硬件信息 -->
      <h4 class="text-base font-medium mb-3">硬件信息</h4>
      <div class="grid grid-cols-2 gap-y-2 gap-x-4 bg-gray-50 rounded-lg p-4">
        <div class="flex">
          <span class="w-20 text-sm text-gray-500 shrink-0">GPU型号</span>
          <span class="text-sm text-gray-900">{{
            props.resource.gpuModel
          }}</span>
        </div>
        <div class="flex">
          <span class="w-20 text-sm text-gray-500 shrink-0">GPU模式</span>
          <span class="text-sm text-gray-900">{{ spec.mode }}</span>
        </div>
        <div class="flex">
          <span class="w-20 text-sm text-gray-500 shrink-0">显存</span>
          <span class="text-sm text-gray-900">{{ spec.gpuMemory }}</span>
        </div>
        <div class="flex">
          <span class="w-20 text-sm text-gray-500 shrink-0">GPU数量</span>
          <span class="text-sm text-gray-900">{{
            props.resource.gpuCount
          }}</span>
        </div>
        <div class="flex">
          <span class="w-20 text-sm text-gray-500 shrink-0">内存</span>
          <span class="text-sm text-gray-900"
            >{{ props.resource.memory ?? 248 }}GB</span
          >
        </div>
        <div class="flex">
          <span class="w-20 text-sm text-gray-500 shrink-0">CPU核心</span>
          <span class="text-sm text-gray-900"
            >{{ props.resource.cpu ?? 15 }}核</span
          >
        </div>
        <div class="flex">
          <span class="w-20 text-sm text-gray-500 shrink-0">系统盘</span>
          <span class="text-sm text-gray-900">{{ spec.systemDisk }}</span>
        </div>
      </div>

      <Divider class="my-3" />

      <!-- 区块3：数据盘 -->
      <h4 class="text-base font-medium mb-3">数据盘</h4>
      <div class="bg-gray-50 rounded-lg p-4 space-y-3">
        <Radio.Group v-model:value="diskType" :disabled="clusterOffline">
          <Radio value="local">高速本地存储</Radio>
          <Radio value="elastic">弹性共享存储</Radio>
        </Radio.Group>
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-500">容量:</span>
          <Select
            v-model:value="diskCapacity"
            style="width: 140px"
            :disabled="clusterOffline"
            :options="[
              { label: '100GB', value: 100 },
              { label: '200GB', value: 200 },
              { label: '500GB', value: 500 },
              { label: '1000GB', value: 1000 },
            ]"
          />
          <Button type="link" size="small" :disabled="clusterOffline">
            查看详情
          </Button>
        </div>
      </div>

      <Divider class="my-3" />

      <!-- 区块4：镜像 -->
      <h4 class="text-base font-medium mb-3">镜像</h4>
      <div class="bg-gray-50 rounded-lg p-4 space-y-3">
        <Radio.Group v-model:value="imageType" :disabled="clusterOffline">
          <Radio value="base">基础镜像</Radio>
          <Radio value="my">我的镜像</Radio>
        </Radio.Group>
        <Cascader
          v-if="imageType === 'base'"
          v-model:value="imageCascade"
          style="width: 100%"
          :disabled="clusterOffline"
          :options="baseCascadeOptions"
          placeholder="选择镜像"
        />
        <Select
          v-else
          v-model:value="imageCascade"
          style="width: 100%"
          :disabled="clusterOffline"
          placeholder="选择我的镜像"
          :options="[
            {
              label: 'my-pytorch-v1 / 2.1.0 / 3.10 / 12.1',
              value: 'my-pytorch-v1',
            },
          ]"
        />
      </div>

      <Divider class="my-3" />

      <!-- 区块5：智能管控 -->
      <h4 class="text-base font-medium mb-3">智能管控</h4>
      <div class="bg-gray-50 rounded-lg p-4">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-sm font-medium text-gray-700">智能管控</div>
            <div class="text-xs text-gray-500 mt-1">
              开启后系统将自动优化资源配置和调度
            </div>
          </div>
          <Switch v-model:checked="smartControl" :disabled="clusterOffline" />
        </div>
      </div>
    </div>

    <!-- 底部操作按钮 -->
    <template #footer>
      <Space>
        <Button @click="handleClose">取消</Button>
        <Button type="primary" :disabled="!canSubmit" @click="handleSubmit">
          立即创建
        </Button>
      </Space>
    </template>
  </Drawer>
</template>
