<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import {
  Button,
  Form,
  FormItem,
  Input,
  Popconfirm,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import ListPageLayout from '#/components/business/list-page-layout.vue';
import { showNotify } from '#/utils/notify';

// === 类型定义 ===
interface UserRow {
  id: number;
  user: string;
  role: '租户管理员' | '算法用户';
  status: '已禁用' | '正常';
  tenant: string;
  email: string;
  created: string;
}

// === Mock 数据 ===
const rows = ref<UserRow[]>([
  {
    id: 1,
    user: 'a01',
    role: '租户管理员',
    status: '正常',
    tenant: 'test01',
    email: 'a01@example.com',
    created: '2026-03-10 03:32:24',
  },
  {
    id: 2,
    user: 'a02',
    role: '算法用户',
    status: '正常',
    tenant: 'test01',
    email: 'a02@example.com',
    created: '2026-04-18 10:11:00',
  },
  {
    id: 3,
    user: 'a03',
    role: '算法用户',
    status: '正常',
    tenant: 'test01',
    email: 'a03@example.com',
    created: '2026-05-01 09:15:30',
  },
  {
    id: 4,
    user: 'zhangsan',
    role: '租户管理员',
    status: '正常',
    tenant: 'ai-lab',
    email: 'zhangsan@ailab.cn',
    created: '2026-02-20 08:00:00',
  },
  {
    id: 5,
    user: 'lisi',
    role: '算法用户',
    status: '正常',
    tenant: 'ai-lab',
    email: 'lisi@ailab.cn',
    created: '2026-03-05 14:30:00',
  },
  {
    id: 6,
    user: 'wangwu',
    role: '算法用户',
    status: '已禁用',
    tenant: 'research-center',
    email: 'wangwu@research.cn',
    created: '2026-03-15 11:20:00',
  },
  {
    id: 7,
    user: 'zhaoliu',
    role: '算法用户',
    status: '正常',
    tenant: 'data-team',
    email: 'zhaoliu@datateam.cn',
    created: '2026-04-02 09:45:00',
  },
  {
    id: 8,
    user: 'sunqi',
    role: '租户管理员',
    status: '正常',
    tenant: 'cv-lab',
    email: 'sunqi@cvlab.cn',
    created: '2026-04-10 16:00:00',
  },
]);

// === 租户别名映射 ===
const TENANT_ALIAS: Record<string, string> = {
  test01: '研发部门',
  'ai-lab': 'AI 实验室',
  'research-center': '研究中心',
  'data-team': '数据团队',
  'cv-lab': 'CV 实验室',
};

const aliasOfTenant = (tenant: string): string =>
  TENANT_ALIAS[tenant] ?? tenant;

// === 筛选状态 ===
const keyword = ref('');
const selectedRowKeys = ref<number[]>([]);

// === 表格列定义 ===
const columns = [
  { title: '用户', dataIndex: 'user', key: 'user', width: 120 },
  { title: '角色', dataIndex: 'role', key: 'role', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '租户/别名', dataIndex: 'tenant', key: 'tenant', width: 140 },
  { title: '邮箱', dataIndex: 'email', key: 'email', width: 180 },
  { title: '创建时间', dataIndex: 'created', key: 'created', width: 160 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' as const },
];

// === 筛选后的数据 ===
const filteredRows = computed(() => {
  return rows.value.filter(
    (r) => !keyword.value || r.user.includes(keyword.value),
  );
});

// === 行选择配置 ===
const rowSelection = computed(() => ({
  type: 'checkbox' as const,
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: (number | string)[]) => {
    selectedRowKeys.value = keys.map(Number);
  },
}));

// === 角色 Tag 颜色 ===
const roleColor = (role: string): string =>
  role === '租户管理员' ? 'blue' : 'default';

// === 状态 Tag 颜色 ===
const statusColor = (status: string): string =>
  status === '正常' ? 'success' : 'warning';

// === Drawer 表单 ===
const form = ref({ user: '', email: '', role: '算法用户' });
const [CreateDrawer, createDrawerApi] = useVbenDrawer({
  title: '添加用户',
  class: 'w-[420px]!',
  contentClass: 'p-6',
  footerClass: 'px-6 py-4',
});

const handleAddUser = () => {
  createDrawerApi.open();
};

const handleSave = () => {
  showNotify('添加用户成功（原型）');
  createDrawerApi.close();
};

const handleEdit = (record: UserRow) => {
  showNotify(`编辑用户 ${record.user}`);
};

const handleResetPassword = (record: UserRow) => {
  showNotify(`已重置用户 ${record.user} 密码`);
};
</script>

<template>
  <ListPageLayout>
    <template #filters>
      <Input
        v-model:value="keyword"
        placeholder="请输入用户"
        allow-clear
        style="width: 240px"
      />
    </template>

    <template #filterActions>
      <Space>
        <Button type="primary" @click="keyword = ''">筛选</Button>
        <Button @click="keyword = ''">重置</Button>
      </Space>
    </template>

    <template #toolbar>
      <Button type="primary" @click="handleAddUser">
        <template #icon><Plus class="size-4" /></template>
        添加用户
      </Button>
      <Button
        :disabled="selectedRowKeys.length === 0"
        @click="showNotify('开始绑定支付方式')"
      >
        支付方式绑定
      </Button>
      <Button @click="showNotify('刷新成功')">刷新</Button>
    </template>

    <Table
      row-key="id"
      :columns="columns"
      :data-source="filteredRows"
      :pagination="{ pageSize: 10, showSizeChanger: true }"
      :row-selection="rowSelection"
      :scroll="{ x: 1200 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'role'">
          <Tag :color="roleColor(record.role)">
            {{ record.role }}
          </Tag>
        </template>

        <template v-else-if="column.key === 'status'">
          <Tag :color="statusColor(record.status)">
            {{ record.status }}
          </Tag>
        </template>

        <template v-else-if="column.key === 'tenant'">
          <div class="flex flex-col gap-0.5">
            <span class="font-medium">{{ record.tenant }}</span>
            <span class="text-xs text-gray-400">{{
              aliasOfTenant(record.tenant)
            }}</span>
          </div>
        </template>

        <template v-else-if="column.key === 'action'">
          <Space>
            <Button
              type="link"
              size="small"
              @click="handleEdit(record as UserRow)"
            >
              编辑
            </Button>
            <Popconfirm
              title="确认重置密码？"
              @confirm="handleResetPassword(record as UserRow)"
            >
              <Button type="link" size="small">修改密码</Button>
            </Popconfirm>
          </Space>
        </template>
      </template>
    </Table>

    <template #append-footer>
      <CreateDrawer>
        <Form layout="vertical" :model="form">
          <FormItem label="用户" required>
            <Input v-model:value="form.user" placeholder="请输入用户名" />
          </FormItem>
          <FormItem label="邮箱" required>
            <Input v-model:value="form.email" placeholder="请输入邮箱" />
          </FormItem>
          <FormItem label="角色" required>
            <Input v-model:value="form.role" placeholder="请输入角色" />
          </FormItem>
        </Form>
        <template #footer>
          <Space>
            <Button @click="createDrawerApi.close()">取消</Button>
            <Button type="primary" @click="handleSave">确认</Button>
          </Space>
        </template>
      </CreateDrawer>
    </template>
  </ListPageLayout>
</template>
