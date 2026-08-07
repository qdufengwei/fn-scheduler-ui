<script setup lang="ts">
import type { ClusterInfo } from '#/mock/types';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenDrawer } from '@vben/common-ui';
import { RotateCw } from '@vben/icons';

import {
  Button,
  Form,
  FormItem,
  Input,
  Pagination,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import ListPageLayout from '#/components/business/list-page-layout.vue';
import { MOCK_ADMIN_CLUSTERS, updateCluster } from '#/mock/admin-cluster';

const router = useRouter();

// 状态标签颜色映射
const STATUS_CONFIG: Record<string, { color: string; text: string }> = {
  运行中: { color: 'success', text: '运行中' },
  离线: { color: 'error', text: '离线' },
  维护中: { color: 'warning', text: '维护中' },
};

// 搜索和分页状态
const keyword = ref('');
const currentPage = ref(1);
const pageSize = ref(10);

// 本地可变副本：编辑/刷新后整体重新赋值，触发响应式更新
const rows = ref([...MOCK_ADMIN_CLUSTERS]);

// 编辑表单状态
const editForm = ref({
  id: 0,
  name: '',
  region: '',
});

// 获取集群列表（包含搜索过滤）——从本地 rows 派生，编辑后重新赋值 rows 即可刷新
const filteredData = computed(() => {
  const search = keyword.value.trim().toLowerCase();
  if (!search) return rows.value;
  return rows.value.filter((cluster) =>
    cluster.name.toLowerCase().includes(search),
  );
});

// 分页后的数据
const displayedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredData.value.slice(start, end);
});

// 总条数
const total = computed(() => filteredData.value.length);

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1;
};

// 重置搜索
const resetFilters = () => {
  keyword.value = '';
  currentPage.value = 1;
};

// 刷新数据：从 mock 重新拉取最新数据整体替换
const handleRefresh = () => {
  rows.value = [...MOCK_ADMIN_CLUSTERS];
  keyword.value = '';
  currentPage.value = 1;
};

// 跳转到节点管理页面（走 Vue Router，兼容 history/hash 模式）
const handleViewNodes = (record: ClusterInfo) => {
  router.push({
    path: '/cluster-resource/node',
    query: { clusterId: String(record.id) },
  });
};

// 保存编辑
const handleSave = () => {
  if (!editForm.value.name || !editForm.value.region) {
    return;
  }

  // 更新 Mock 数据（不可变替换）
  updateCluster(editForm.value.id, {
    name: editForm.value.name,
    region: editForm.value.region,
  });

  // 重新拉取数据，触发表格刷新
  rows.value = [...MOCK_ADMIN_CLUSTERS];
  closeDrawer();
};

// 格式化 CPU 显示
const formatCpu = (cpu: number): string => `${cpu}核`;

// 格式化内存显示
const formatMemory = (gb: number): string => `${gb.toFixed(2)} GB`;

// 格式化磁盘显示
const formatDisk = (tb: number): string => `${tb.toFixed(2)} TB`;

// Drawer hook
const [EditDrawer, drawerApi] = useVbenDrawer({
  contentClass: 'p-6',
  footerClass: 'px-6 py-4',
  class: 'w-[560px]!',
  title: '',
});

// 打开编辑 Drawer
const handleEdit = (record: ClusterInfo) => {
  editForm.value = {
    id: record.id,
    name: record.name,
    region: record.region,
  };
  drawerApi.open();
};

// 关闭 Drawer
const closeDrawer = () => {
  drawerApi.close();
};
</script>

<template>
  <div>
    <ListPageLayout>
      <!-- 筛选区域 -->
      <template #filters>
        <div class="flex flex-wrap items-center gap-4">
          <Input
            v-model:value="keyword"
            placeholder="搜索集群名称"
            style="width: 220px"
            allow-clear
            @press-enter="handleSearch"
          />
        </div>
      </template>

      <template #filterActions>
        <Space>
          <Button type="primary" @click="handleSearch">筛选</Button>
          <Button @click="resetFilters">重置</Button>
        </Space>
      </template>

      <!-- 列表工具栏 -->
      <template #toolbar>
        <Button type="primary" @click="handleRefresh">
          <template #icon><RotateCw class="size-4" /></template>
          刷新
        </Button>
      </template>

      <!-- 表格视图 -->
      <Table
        row-key="id"
        :data-source="displayedData"
        :pagination="false"
        :columns="[
          { title: '集群名称', dataIndex: 'name', width: 150 },
          { title: '区域', dataIndex: 'region', width: 100 },
          { title: '集群分组', dataIndex: 'group', width: 120 },
          { title: '供应商', dataIndex: 'provider', width: 120 },
          { title: '节点数量', dataIndex: 'nodeCount', width: 100 },
          { title: 'CPU 总数', dataIndex: 'cpuTotal', width: 100 },
          { title: '内存总量', dataIndex: 'memoryTotal', width: 120 },
          { title: '磁盘总量', dataIndex: 'diskTotal', width: 120 },
          { title: '状态', dataIndex: 'status', width: 100 },
          { title: '创建时间', dataIndex: 'createdAt', width: 180 },
          { title: '操作', dataIndex: 'action', width: 120, fixed: 'right' },
        ]"
      >
        <template #bodyCell="{ column, record }">
          <!-- 集群名称 -->
          <template v-if="column.dataIndex === 'name'">
            <span class="font-medium text-gray-900 dark:text-zinc-100">{{
              record.name
            }}</span>
          </template>

          <!-- 节点数量（可点击） -->
          <template v-if="column.dataIndex === 'nodeCount'">
            <a
              class="text-blue-600 hover:text-blue-700 cursor-pointer font-medium"
              @click="handleViewNodes(record as ClusterInfo)"
            >
              {{ record.nodeCount }}
            </a>
          </template>

          <!-- CPU 总数 -->
          <template v-if="column.dataIndex === 'cpuTotal'">
            <span class="text-gray-700 dark:text-zinc-300">{{
              formatCpu(record.cpuTotal)
            }}</span>
          </template>

          <!-- 内存总量 -->
          <template v-if="column.dataIndex === 'memoryTotal'">
            <span class="text-gray-700 dark:text-zinc-300">{{
              formatMemory(record.memoryTotal)
            }}</span>
          </template>

          <!-- 磁盘总量 -->
          <template v-if="column.dataIndex === 'diskTotal'">
            <span class="text-gray-700 dark:text-zinc-300">{{
              formatDisk(record.diskTotal)
            }}</span>
          </template>

          <!-- 状态标签 -->
          <template v-if="column.dataIndex === 'status'">
            <Tag
              :color="STATUS_CONFIG[record.status]?.color || 'default'"
              class="!rounded-full"
            >
              {{ STATUS_CONFIG[record.status]?.text || record.status }}
            </Tag>
          </template>

          <!-- 创建时间 -->
          <template v-if="column.dataIndex === 'createdAt'">
            <span class="text-gray-700 dark:text-zinc-300">
              {{
                new Date(record.createdAt).toLocaleString('zh-CN', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })
              }}
            </span>
          </template>

          <!-- 操作按钮 -->
          <template v-if="column.dataIndex === 'action'">
            <Button
              type="link"
              size="small"
              @click="handleEdit(record as ClusterInfo)"
            >
              编辑
            </Button>
          </template>
        </template>
      </Table>

      <!-- 分页 -->
      <div class="fn-list-pagination flex items-center justify-end">
        <Pagination
          v-model:current="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :show-size-changer="true"
          :show-quick-jumper="true"
          :page-size-options="['10', '20', '50', '100']"
          :show-total="() => `共 ${total} 条`"
        />
      </div>
    </ListPageLayout>

    <!-- 编辑集群 Drawer -->
    <EditDrawer>
      <template #title>编辑集群</template>
      <Form
        :label-col="{ span: 4 }"
        :wrapper-col="{ span: 20 }"
        label-align="left"
        class="py-4"
      >
        <FormItem label="集群 ID">
          <Input :value="editForm.id" disabled style="width: 100%" />
        </FormItem>

        <FormItem label="集群名称" required>
          <Input
            v-model:value="editForm.name"
            placeholder="请输入集群名称"
            style="width: 100%"
          />
        </FormItem>

        <FormItem label="区域" required>
          <Input
            v-model:value="editForm.region"
            placeholder="请输入区域"
            style="width: 100%"
          />
        </FormItem>
      </Form>
      <template #footer>
        <div class="flex items-center justify-end gap-3 pr-4">
          <Button @click="closeDrawer()">取消</Button>
          <Button type="primary" @click="handleSave">确认</Button>
        </div>
      </template>
    </EditDrawer>
  </div>
</template>

<style scoped>
/* 表格样式继承自 ListPageLayout */
</style>
