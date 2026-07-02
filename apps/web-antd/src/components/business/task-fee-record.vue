<script setup lang="ts">
import type { BillingSummary, FeeRecord } from '#/utils/billing';

import { computed } from 'vue';

import { Table, Tag } from 'ant-design-vue';

import {
  calculateBillingSummary,
  feeRecordColumns,
  formatGpuHours,
  formatMoney,
  parseRuntimeToHours,
} from '#/utils/billing';

const props = withDefaults(defineProps<Props>(), {
  title: '',
  // 是否为实时费用：实时费用运行时长由父级实时计时器驱动，可动态变化
  live: false,
  // 是否显示统计卡片：历史费用记录展开时不需要显示，因为已在列表中展示
  showSummary: true,
});

interface Props {
  record: FeeRecord;
  /** 区块标题，如「实时费用」「历史费用记录」；为空则不显示标题行 */
  title?: string;
  /** 是否实时费用：用于结束时间为空时展示「至今」占位 */
  live?: boolean;
  /** 是否显示统计卡片（运行时长、GPU卡时、费用、计费方式、时间） */
  showSummary?: boolean;
}

// 由角色与运行时长计算得到的计费汇总（统计卡 + 明细表共用）
const summary = computed<BillingSummary>(() =>
  calculateBillingSummary(
    props.record.roles,
    parseRuntimeToHours(props.record.runtime),
  ),
);

const columns = [...feeRecordColumns];

// 结束时间展示：实时费用且无结束时间 → 至今
const endTimeText = computed(() => {
  if (props.record.endTime) return props.record.endTime;
  return props.live ? '至今' : '-';
});

// 计费状态颜色
const statusColor = (status: FeeRecord['billingStatus']) => {
  if (status === '计费中') return 'processing';
  if (status === '已结算') return 'success';
  if (status === '异常') return 'error';
  return 'default';
};
</script>

<template>
  <div class="pt-2">
    <!-- 标题行 -->
    <div v-if="title" class="mb-4 flex items-center justify-between">
      <h3 class="text-base font-bold text-slate-800">{{ title }}</h3>
      <Tag :color="statusColor(record.billingStatus)">
        {{ record.billingStatus }}
      </Tag>
    </div>

    <!-- 统计卡片（仅在showSummary为true时显示） -->
    <div
      v-if="showSummary"
      class="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4 md:grid-cols-6"
    >
      <div>
        <div class="text-xs text-slate-400">运行时长</div>
        <div class="mt-1 text-sm font-semibold text-slate-700">
          {{ record.runtime }}
        </div>
      </div>
      <div>
        <div class="text-xs text-slate-400">总 GPU 卡时</div>
        <div class="mt-1 text-sm font-semibold text-slate-700">
          {{ formatGpuHours(summary.gpuHours) }}
        </div>
      </div>
      <div>
        <div class="text-xs text-slate-400">计费方式</div>
        <div class="mt-1 text-sm font-semibold text-slate-700">
          按实际运行卡时
        </div>
      </div>
      <div>
        <div class="text-xs text-slate-400">当前费用</div>
        <div class="mt-1 text-sm font-semibold text-blue-600">
          {{ formatMoney(summary.amount) }}
        </div>
      </div>
      <div>
        <div class="text-xs text-slate-400">开始时间</div>
        <div class="mt-1 text-sm font-semibold text-slate-700">
          {{ record.startTime || '-' }}
        </div>
      </div>
      <div>
        <div class="text-xs text-slate-400">结束时间</div>
        <div class="mt-1 text-sm font-semibold text-slate-700">
          {{ endTimeText }}
        </div>
      </div>
    </div>

    <!-- 计费明细表 -->
    <Table
      v-if="summary.roles.length > 0"
      row-key="role"
      :columns="columns"
      :data-source="summary.roles"
      :pagination="false"
      size="small"
      class="rounded-lg overflow-hidden border border-slate-100"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'unitPrice'">
          {{ formatMoney(record.unitPrice) }}
        </template>
        <template v-else-if="column.key === 'gpuHours'">
          {{ formatGpuHours(record.gpuHours) }}
        </template>
        <template v-else-if="column.key === 'amount'">
          <span class="font-semibold text-slate-800">{{
            formatMoney(record.amount)
          }}</span>
        </template>
      </template>
    </Table>
    <div
      v-else
      class="rounded-lg border border-dashed border-slate-200 px-4 py-3 text-sm text-slate-400"
    >
      当前任务未占用 GPU 资源，不产生 GPU 卡时费用。
    </div>
  </div>
</template>
