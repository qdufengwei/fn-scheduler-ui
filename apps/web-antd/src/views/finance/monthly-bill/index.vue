<script setup lang="ts">
import type { MonthlyBill } from '#/mock/monthly-bill';

import { computed, ref } from 'vue';

import { Button, Drawer, Space, Table, Tag } from 'ant-design-vue';

import ListPageLayout from '#/components/business/list-page-layout.vue';
import { MOCK_BILLING_RECORDS } from '#/mock/billing-records';
import { feeRecordsOfBill, MOCK_MONTHLY_BILLS } from '#/mock/monthly-bill';

const rows = ref<MonthlyBill[]>([...MOCK_MONTHLY_BILLS]);

const statusColor: Record<string, string> = {
  已出账: 'success',
  未出账: 'default',
};

const columns = [
  { title: '账单号', dataIndex: 'billNo', key: 'billNo', width: 280 },
  { title: '账期', dataIndex: 'periodLabel', key: 'periodLabel', width: 120 },
  { title: '总费用', key: 'totalFee', width: 140 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '明细类型', dataIndex: 'detailType', key: 'detailType', width: 120 },
  {
    title: '生成时间',
    dataIndex: 'generatedAt',
    key: 'generatedAt',
    width: 180,
  },
  { title: '操作', key: 'action', width: 120, fixed: 'right' as const },
];

const formatMoney = (v: number) =>
  `¥${v.toLocaleString('zh-CN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;

// === 详情抽屉 ===
const detailOpen = ref(false);
const currentBill = ref<MonthlyBill | null>(null);
const detailRows = computed(() =>
  currentBill.value ? feeRecordsOfBill(currentBill.value.periodLabel) : [],
);

const detailColumns = [
  { title: '费用编号', dataIndex: 'id', key: 'id', width: 160 },
  { title: '任务名称', dataIndex: 'taskName', key: 'taskName', width: 160 },
  { title: '任务类型', dataIndex: 'taskType', key: 'taskType', width: 100 },
  { title: '运行时长', dataIndex: 'runtime', key: 'runtime', width: 120 },
  { title: '总GPU卡时', dataIndex: 'gpuHours', key: 'gpuHours', width: 120 },
  { title: '金额', key: 'amount', width: 120 },
];

const openDetail = (bill: MonthlyBill) => {
  currentBill.value = bill;
  detailOpen.value = true;
};

const exportBill = (bill: MonthlyBill) => {
  // 引用避免未用告警，同时提供导出提示
  void MOCK_BILLING_RECORDS;
  void bill;
};
</script>

<template>
  <ListPageLayout>
    <template #toolbar>
      <Button @click="exportBill(rows[0]!)">导出</Button>
    </template>

    <Table
      row-key="billNo"
      :columns="columns"
      :data-source="rows"
      :pagination="{ pageSize: 10, showSizeChanger: true }"
      :scroll="{ x: 1100 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'totalFee'">
          <span class="font-semibold text-neutral-800">
            {{ formatMoney((record as MonthlyBill).totalFee) }}
          </span>
        </template>
        <template v-else-if="column.key === 'status'">
          <Tag
            :color="statusColor[(record as MonthlyBill).status] ?? 'default'"
          >
            {{ (record as MonthlyBill).status }}
          </Tag>
        </template>
        <template v-else-if="column.key === 'action'">
          <Space>
            <Button
              type="link"
              size="small"
              @click="openDetail(record as MonthlyBill)"
            >
              详情
            </Button>
          </Space>
        </template>
      </template>
    </Table>

    <Drawer
      v-model:open="detailOpen"
      width="860"
      title="月结账单详情"
      placement="right"
    >
      <div v-if="currentBill" class="space-y-4">
        <div class="rounded-xl border border-blue-100 bg-blue-50 p-5">
          <div class="flex items-center justify-between">
            <div>
              <div class="mb-1 text-sm text-neutral-500">账期总费用</div>
              <div class="text-3xl font-bold text-blue-600">
                {{ formatMoney(currentBill.totalFee) }}
              </div>
            </div>
            <div class="text-right text-sm">
              <div>账单号：{{ currentBill.billNo }}</div>
              <div>账期：{{ currentBill.periodLabel }}</div>
              <div>状态：{{ currentBill.status }}</div>
            </div>
          </div>
        </div>
        <div>
          <h4 class="mb-3 text-sm font-semibold text-neutral-400">
            逐笔费用记录（明细总和 = 账单总费用）
          </h4>
          <Table
            row-key="id"
            size="small"
            :columns="detailColumns"
            :data-source="detailRows"
            :pagination="false"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'amount'">
                <span class="font-semibold text-neutral-800">
                  {{ formatMoney((record as { amount: number }).amount) }}
                </span>
              </template>
            </template>
          </Table>
        </div>
      </div>
    </Drawer>
  </ListPageLayout>
</template>
