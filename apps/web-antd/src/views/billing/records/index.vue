<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { Eye, RotateCw } from '@vben/icons';

import {
  Button,
  DatePicker,
  Descriptions,
  DescriptionsItem,
  Drawer,
  Input,
  Pagination,
  Select,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import ListPageLayout from '#/components/business/list-page-layout.vue';
import {
  type BillingRecord,
  MOCK_BILLING_RECORDS,
} from '#/mock/billing-records';
import {
  formatGpuHours,
  formatMoney,
  getBillingDetailColumns,
} from '#/utils/billing';
import { showInfo } from '#/utils/notify';

const router = useRouter();

const keyword = ref('');
const taskType = ref<string>();
const status = ref<string>();
const tenant = ref<string>();
const spec = ref<string>();
const currentPage = ref(1);
const pageSize = ref(10);
const detailOpen = ref(false);
const currentRecord = ref<BillingRecord>();

const taskTypeOptions = ['训练任务', '模型微调', '推理服务', '开发机'].map(
  (value) => ({ label: value, value }),
);
const statusOptions = ['计费中', '已结算', '已停止', '异常'].map((value) => ({
  label: value,
  value,
}));
const tenantOptions = Array.from(
  new Set(MOCK_BILLING_RECORDS.map((item) => item.tenant)),
).map((value) => ({ label: value, value }));
const specOptions = Array.from(
  new Set(MOCK_BILLING_RECORDS.map((item) => item.resourceSpec)),
).map((value) => ({ label: value, value }));

const filteredRows = computed(() => {
  return MOCK_BILLING_RECORDS.filter((item) => {
    const text = `${item.id} ${item.taskId} ${item.taskName} ${item.user} ${item.userId}`;
    return (
      (!keyword.value || text.toLowerCase().includes(keyword.value.toLowerCase())) &&
      (!taskType.value || item.taskType === taskType.value) &&
      (!status.value || item.billingStatus === status.value) &&
      (!tenant.value || item.tenant === tenant.value) &&
      (!spec.value || item.resourceSpec === spec.value)
    );
  });
});

const pagedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredRows.value.slice(start, start + pageSize.value);
});

const columns = [
  { title: '费用单号', dataIndex: 'id', key: 'id', width: 180 },
  { title: '任务名称', dataIndex: 'taskName', key: 'taskName', width: 140 },
  { title: '任务ID', dataIndex: 'taskId', key: 'taskId', width: 120 },
  { title: '任务类型', dataIndex: 'taskType', key: 'taskType', width: 100 },
  { title: '运行时长', dataIndex: 'runtime', key: 'runtime', width: 120 },
  { title: '总GPU卡时', dataIndex: 'gpuHours', key: 'gpuHours', width: 110 },
  { title: '当前费用', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '状态', dataIndex: 'billingStatus', key: 'billingStatus', width: 100 },
  { title: '用户ID', dataIndex: 'userId', key: 'userId', width: 100 },
  { title: '操作', key: 'action', fixed: 'right' as const, width: 160 },
];

// 计费明细列：根据当前查看的记录任务类型动态生成
const detailRoleColumns = computed(() => {
  if (!currentRecord.value) return [];
  return getBillingDetailColumns(currentRecord.value.taskType);
});

function resetFilters() {
  keyword.value = '';
  taskType.value = undefined;
  status.value = undefined;
  tenant.value = undefined;
  spec.value = undefined;
  currentPage.value = 1;
}

function openDetail(record: Record<string, any>) {
  currentRecord.value = record as BillingRecord;
  detailOpen.value = true;
}

function jumpToTask(record: Record<string, any>) {
  router.push(`/admin-task/latest/detail/${record.taskId}`);
}
</script>

<template>
  <div>
    <ListPageLayout>
      <template #filters>
        <div class="flex flex-wrap items-center gap-4">
          <DatePicker.RangePicker />
          <Input
            v-model:value="keyword"
            allow-clear
            placeholder="搜索费用单号/任务/用户ID"
            style="width: 220px"
          />
          <Select
            v-model:value="taskType"
            allow-clear
            placeholder="任务类型"
            style="width: 140px"
            :options="taskTypeOptions"
          />
          <Select
            v-model:value="status"
            allow-clear
            placeholder="计费状态"
            style="width: 140px"
            :options="statusOptions"
          />
          <Select
            v-model:value="tenant"
            allow-clear
            placeholder="租户"
            style="width: 140px"
            :options="tenantOptions"
          />
          <Select
            v-model:value="spec"
            allow-clear
            placeholder="资源规格"
            style="width: 180px"
            :options="specOptions"
          />
        </div>
      </template>
      <template #filterActions>
        <Button type="primary" @click="currentPage = 1">筛选</Button>
        <Button @click="resetFilters">重置</Button>
      </template>
      <template #toolbar>
        <Button @click="showInfo('已导出费用记录（原型）')">导出</Button>
        <Button @click="showInfo('已刷新费用记录')">
          <template #icon><RotateCw class="size-4" /></template>
          刷新
        </Button>
      </template>

      <Table
        row-key="id"
        :columns="columns"
        :data-source="pagedRows"
        :pagination="false"
        :scroll="{ x: 1400 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'taskName'">
            <div class="flex flex-col">
              <span class="font-medium text-slate-800">{{ record.taskName }}</span>
              <span class="text-xs text-slate-400">{{ record.tenant }}</span>
            </div>
          </template>
          <template v-else-if="column.key === 'userId'">
            <span class="font-mono text-slate-600">{{ record.userId }}</span>
          </template>
          <template v-else-if="column.key === 'gpuHours'">
            {{ formatGpuHours(record.gpuHours) }}
          </template>
          <template v-else-if="column.key === 'amount'">
            <span class="font-semibold text-slate-800">{{
              formatMoney(record.amount)
            }}</span>
          </template>
          <template v-else-if="column.key === 'billingStatus'">
            <Tag :color="record.billingStatus === '计费中' ? 'processing' : 'default'">
              {{ record.billingStatus }}
            </Tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <Space>
              <Button type="link" size="small" @click="openDetail(record)">
                <template #icon><Eye class="size-4" /></template>
                详情
              </Button>
              <Button type="link" size="small" @click="jumpToTask(record)">
                查看任务
              </Button>
            </Space>
          </template>
        </template>
      </Table>

      <div class="fn-list-pagination flex items-center justify-end">
        <Pagination
          v-model:current="currentPage"
          v-model:page-size="pageSize"
          :total="filteredRows.length"
          :show-size-changer="true"
          :show-quick-jumper="true"
          :page-size-options="['10', '20', '50', '100']"
        />
      </div>
    </ListPageLayout>

    <Drawer
      v-model:open="detailOpen"
      width="840"
      title="费用详情"
      placement="right"
    >
      <div v-if="currentRecord" class="space-y-5">
        <Descriptions bordered size="small" :column="2">
          <DescriptionsItem label="费用单号">
            {{ currentRecord.id }}
          </DescriptionsItem>
          <DescriptionsItem label="计费状态">
            <Tag
              :color="
                currentRecord.billingStatus === '计费中'
                  ? 'processing'
                  : 'default'
              "
            >
              {{ currentRecord.billingStatus }}
            </Tag>
          </DescriptionsItem>
          <DescriptionsItem label="任务名称">
            {{ currentRecord.taskName }}
          </DescriptionsItem>
          <DescriptionsItem label="任务ID">
            {{ currentRecord.taskId }}
          </DescriptionsItem>
          <DescriptionsItem label="任务类型">
            {{ currentRecord.taskType }}
          </DescriptionsItem>
          <DescriptionsItem label="用户">
            {{ currentRecord.user }}（{{ currentRecord.userId }}）
          </DescriptionsItem>
          <DescriptionsItem label="运行时长">
            {{ currentRecord.runtime }}
          </DescriptionsItem>
          <DescriptionsItem label="总GPU卡时">
            {{ formatGpuHours(currentRecord.gpuHours) }}
          </DescriptionsItem>
          <DescriptionsItem label="当前费用">
            <span class="font-semibold text-blue-600">{{
              formatMoney(currentRecord.amount)
            }}</span>
          </DescriptionsItem>
          <DescriptionsItem label="开始时间">
            {{ currentRecord.startTime }}
          </DescriptionsItem>
          <DescriptionsItem label="结束时间">
            {{ currentRecord.endTime || '-' }}
          </DescriptionsItem>
        </Descriptions>

        <div>
          <div class="mb-3 text-base font-medium text-slate-800">
            计费明细（{{ currentRecord.taskType }}）
          </div>
          <Table
            row-key="role"
            size="small"
            :columns="detailRoleColumns"
            :data-source="currentRecord.roles"
            :pagination="false"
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
        </div>

        <div class="flex justify-end">
          <Button type="primary" @click="jumpToTask(currentRecord)">
            查看关联任务
          </Button>
        </div>
      </div>
    </Drawer>
  </div>
</template>
