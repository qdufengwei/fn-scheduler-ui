<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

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
const currentUser = 'test01';
const keyword = ref('');
const taskType = ref<string>();
const status = ref<string>();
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

const userRows = computed(() =>
  MOCK_BILLING_RECORDS.filter((item) => item.user === currentUser),
);

const filteredRows = computed(() => {
  return userRows.value.filter((item) => {
    const text = `${item.id} ${item.taskId} ${item.taskName}`;
    return (
      (!keyword.value || text.toLowerCase().includes(keyword.value.toLowerCase())) &&
      (!taskType.value || item.taskType === taskType.value) &&
      (!status.value || item.billingStatus === status.value)
    );
  });
});

const pagedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredRows.value.slice(start, start + pageSize.value);
});

const overview = computed(() => ({
  amount: userRows.value.reduce((sum, item) => sum + item.amount, 0),
  gpuHours: userRows.value.reduce((sum, item) => sum + item.gpuHours, 0),
  running: userRows.value.filter((item) => item.billingStatus === '计费中')
    .length,
}));

function getResourceParts(resourceSpec: string) {
  const [gpuModel = resourceSpec, resourceMode = '-'] = resourceSpec
    .split('/')
    .map((item) => item.trim());
  return {
    gpuModel,
    resourceMode,
  };
}

function getRecordGpuCount(record: BillingRecord) {
  return record.roles.reduce(
    (sum, role) => sum + role.gpuCount * role.replicas,
    0,
  );
}

function getRecordInstanceCount(record: BillingRecord) {
  return record.roles.reduce((sum, role) => sum + role.replicas, 0);
}

function getAverageUnitPrice(record: BillingRecord) {
  if (record.gpuHours <= 0) return record.unitPrice;
  return record.amount / record.gpuHours;
}

const columns = [
  { title: '费用单号', dataIndex: 'id', key: 'id', width: 180 },
  { title: '任务名称/ID', dataIndex: 'taskName', key: 'taskName', width: 220 },
  { title: '任务类型', dataIndex: 'taskType', key: 'taskType', width: 110 },
  { title: '资源规格明细', dataIndex: 'resourceSpec', key: 'resourceSpec', width: 220 },
  { title: 'GPU数量(卡)', dataIndex: 'gpuCount', key: 'gpuCount', width: 110 },
  { title: '单价(元/卡时)', dataIndex: 'unitPrice', key: 'unitPrice', width: 130 },
  { title: 'GPU卡时(卡时)', dataIndex: 'gpuHours', key: 'gpuHours', width: 130 },
  { title: '费用(元)', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '状态', dataIndex: 'billingStatus', key: 'billingStatus', width: 100 },
  { title: '计费时间', dataIndex: 'startTime', key: 'startTime', width: 180 },
  { title: '操作', key: 'action', fixed: 'right' as const, width: 150 },
];

const roleColumns = [
  { title: '角色', dataIndex: 'role', key: 'role' },
  { title: '实例数(个)', dataIndex: 'replicas', key: 'replicas', width: 100 },
  { title: '单实例GPU(卡)', dataIndex: 'gpuCount', key: 'gpuCount', width: 130 },
  { title: '资源规格', dataIndex: 'resourceSpec', key: 'resourceSpec' },
  { title: '单价(元/卡时)', dataIndex: 'unitPrice', key: 'unitPrice', width: 140 },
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
  currentPage.value = 1;
}

function openDetail(record: Record<string, any>) {
  currentRecord.value = record as BillingRecord;
  detailOpen.value = true;
}

function jumpToTask(record: Record<string, any>) {
  router.push(`/user-task/latest/training/detail/${record.taskId}`);
}
</script>

<template>
  <div>
    <ListPageLayout>
      <template #before>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div class="rounded-xl border border-neutral-100 bg-white p-4 shadow-sm">
            <div class="text-xs text-slate-400">累计费用</div>
            <div class="mt-2 text-2xl font-semibold text-slate-800">
              {{ formatMoney(overview.amount) }}
            </div>
          </div>
          <div class="rounded-xl border border-neutral-100 bg-white p-4 shadow-sm">
            <div class="text-xs text-slate-400">累计 GPU 卡时</div>
            <div class="mt-2 text-2xl font-semibold text-slate-800">
              {{ formatGpuHours(overview.gpuHours) }}
            </div>
          </div>
          <div class="rounded-xl border border-neutral-100 bg-white p-4 shadow-sm">
            <div class="text-xs text-slate-400">计费中任务</div>
            <div class="mt-2 text-2xl font-semibold text-blue-600">
              {{ overview.running }}
            </div>
          </div>
        </div>
      </template>

      <template #filters>
        <div class="flex flex-wrap items-center gap-4">
          <DatePicker.RangePicker />
          <Input
            v-model:value="keyword"
            allow-clear
            placeholder="搜索费用单号/任务"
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
        </div>
      </template>
      <template #filterActions>
        <Button type="primary" @click="currentPage = 1">筛选</Button>
        <Button @click="resetFilters">重置</Button>
      </template>
      <template #toolbar>
        <Button @click="showInfo('已导出费用记录（原型）')">导出</Button>
      </template>

      <Table
        row-key="id"
        :columns="columns"
        :data-source="pagedRows"
        :pagination="false"
        :scroll="{ x: 1200 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'taskName'">
            <div class="flex flex-col">
              <span class="font-medium text-slate-800">{{ record.taskName }}</span>
              <span class="text-xs text-slate-400">{{ record.taskId }}</span>
            </div>
          </template>
          <template v-else-if="column.key === 'gpuHours'">
            {{ formatGpuHours(record.gpuHours) }} 卡时
          </template>
          <template v-else-if="column.key === 'gpuCount'">
            {{ getRecordGpuCount(record as BillingRecord) }} 卡
          </template>
          <template v-else-if="column.key === 'unitPrice'">
            {{ formatMoney(getAverageUnitPrice(record as BillingRecord)) }}/卡时
          </template>
          <template v-else-if="column.key === 'resourceSpec'">
            <div class="flex flex-col">
              <span class="font-medium text-slate-800">
                {{ getResourceParts(record.resourceSpec).gpuModel }}
              </span>
              <span class="text-xs text-slate-400">
                模式：{{ getResourceParts(record.resourceSpec).resourceMode }} ·
                实例：{{ getRecordInstanceCount(record as BillingRecord) }} 个
              </span>
            </div>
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
                详情
              </Button>
              <Button type="link" size="small" @click="jumpToTask(record)">
                任务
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
      width="760"
      title="费用详情"
      placement="right"
    >
      <div v-if="currentRecord" class="space-y-5">
        <Descriptions bordered size="small" title="基础信息" :column="2">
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

        <Descriptions bordered size="small" title="资源规格明细" :column="2">
          <DescriptionsItem label="GPU型号">
            {{ getResourceParts(currentRecord.resourceSpec).gpuModel }}
          </DescriptionsItem>
          <DescriptionsItem label="资源模式">
            {{ getResourceParts(currentRecord.resourceSpec).resourceMode }}
          </DescriptionsItem>
          <DescriptionsItem label="GPU数量">
            {{ getRecordGpuCount(currentRecord) }} 卡
          </DescriptionsItem>
          <DescriptionsItem label="实例数量">
            {{ getRecordInstanceCount(currentRecord) }} 个
          </DescriptionsItem>
          <DescriptionsItem label="计费用量">
            {{ formatGpuHours(currentRecord.gpuHours) }} 卡时
          </DescriptionsItem>
          <DescriptionsItem label="平均单价">
            {{ formatMoney(getAverageUnitPrice(currentRecord)) }} / 卡时
          </DescriptionsItem>
          <DescriptionsItem label="费用金额">
            {{ formatMoney(currentRecord.amount) }} 元
          </DescriptionsItem>
          <DescriptionsItem label="计费单位">
            元 / 卡时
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
              <template v-if="column.key === 'replicas'">
                {{ record.replicas }} 个
              </template>
              <template v-else-if="column.key === 'gpuCount'">
                {{ record.gpuCount }} 卡
              </template>
              <template v-else-if="column.key === 'unitPrice'">
                {{ formatMoney(record.unitPrice) }}
              </template>
              <template v-else-if="column.key === 'gpuHours'">
                {{ formatGpuHours(record.gpuHours) }} 卡时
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
