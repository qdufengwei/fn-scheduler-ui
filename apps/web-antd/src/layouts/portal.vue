<script lang="ts" setup>
import { computed, h, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { createIconifyIcon } from '@vben/icons';
import { preferences } from '@vben/preferences';

import { Layout, Menu, MenuItem, SubMenu, Button, Divider } from 'ant-design-vue';

import {
  PORTAL_WINDOW_NAME,
  WORKSPACE_WINDOW_NAME,
  openOrFocus,
} from '#/utils/tab';
import { useAuthStore } from '#/store';

const HomeIcon = createIconifyIcon('lucide:home');
const MarketIcon = createIconifyIcon('lucide:shopping-bag');
const CloudIcon = createIconifyIcon('lucide:cloud');
const RocketIcon = createIconifyIcon('lucide:rocket');
const LoginIcon = createIconifyIcon('lucide:log-in');
const ModelIcon = createIconifyIcon('lucide:brain');
const DatasetIcon = createIconifyIcon('lucide:database');
const TokenIcon = createIconifyIcon('lucide:coins');
const ContainerIcon = createIconifyIcon('lucide:box');
const ServerIcon = createIconifyIcon('lucide:server');
const TrainIcon = createIconifyIcon('lucide:graduation-cap');
const TuneIcon = createIconifyIcon('lucide:sliders-horizontal');
const InferIcon = createIconifyIcon('lucide:zap');
const DevIcon = createIconifyIcon('lucide:terminal');
const DocIcon = createIconifyIcon('lucide:book-open');
const DashboardIcon = createIconifyIcon('lucide:layout-dashboard');

// 页脚服务保障带 icon
const HeadsetIcon = createIconifyIcon('lucide:headset');
const FileCheckIcon = createIconifyIcon('lucide:file-check');
const ShieldCheckIcon = createIconifyIcon('lucide:shield-check');
const LifeBuoyIcon = createIconifyIcon('lucide:life-buoy');

// 页脚服务保障项（布局级常量，内联 hardcode）
const serviceGuarantees = [
  {
    icon: () => h(HeadsetIcon),
    title: '7×24 技术服务',
    desc: '专业团队全天候响应',
  },
  {
    icon: () => h(FileCheckIcon),
    title: '免费备案',
    desc: '协助完成合规备案',
  },
  {
    icon: () => h(ShieldCheckIcon),
    title: '无忧退款',
    desc: '未使用资源可退',
  },
  {
    icon: () => h(LifeBuoyIcon),
    title: '全周期服务',
    desc: '从接入到运维全程护航',
  },
];

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const appName = computed(() => preferences.app.name);

const menuItems = [
  { key: '/portal/home', label: '首页', icon: () => h(HomeIcon) },
  {
    key: '/portal/market',
    label: '算力市场',
    icon: () => h(MarketIcon),
    children: [
      {
        key: '/portal/market?tab=container',
        label: '容器',
        icon: () => h(ContainerIcon),
      },
      {
        key: '/portal/market?tab=bare-metal',
        label: '裸金属',
        icon: () => h(ServerIcon),
      },
    ],
  },
  {
    key: '/portal/maas',
    label: 'MaaS',
    icon: () => h(CloudIcon),
    children: [
      {
        key: '/portal/maas/model',
        label: '模型',
        icon: () => h(ModelIcon),
      },
      {
        key: '/portal/maas/dataset',
        label: '数据集',
        icon: () => h(DatasetIcon),
      },
    ],
  },
  {
    key: '/portal/ai-dev',
    label: 'AI开发',
    icon: () => h(RocketIcon),
    children: [
      {
        key: '/portal/ai-dev/training',
        label: '训练任务',
        icon: () => h(TrainIcon),
      },
      {
        key: '/portal/ai-dev/fine-tuning',
        label: '模型微调',
        icon: () => h(TuneIcon),
      },
      {
        key: '/portal/ai-dev/inference',
        label: '推理任务',
        icon: () => h(InferIcon),
      },
      {
        key: '/portal/ai-dev/dev-machine',
        label: '开发机',
        icon: () => h(DevIcon),
      },
    ],
  },
  { key: '/portal/token-market', label: 'Token市场', icon: () => h(TokenIcon) },
];

const selectedKeys = computed(() => {
  const path = route.path;
  if (path.startsWith('/portal/maas')) {
    return [path];
  }
  if (path.startsWith('/portal/ai-dev')) {
    return [path];
  }
  return [path];
});

const openKeys = ref<string[]>([]);

function handleMenuClick({ key }: { key: string | number }) {
  const keyStr = String(key);
  // 处理带query参数的路由（算力市场子菜单）
  if (keyStr.startsWith('/portal/market?')) {
    const [path, query] = keyStr.split('?');
    const tab = query?.split('=')[1];
    router.push({ path, query: tab ? { tab } : undefined });
    return;
  }
  router.push(keyStr);
}

// 一级菜单（带 children 的 submenu）标题点击时跳到第一个子菜单。
// horizontal 模式下 submenu 标题默认只展开/收起子菜单、不导航，
// 这里补充「点一级菜单标题 → 跳第一个子菜单」的行为，符合门户导航直觉。
// SubMenu 的 titleClick 事件签名是 (event, key)，key 即该一级菜单的 key。
function navigateToFirstChild(parentKey: string) {
  const parent = menuItems.find((m) => m.key === parentKey);
  const firstChild = parent?.children?.[0];
  if (firstChild) {
    handleMenuClick({ key: firstChild.key });
  }
}

function handleTitleClick(_event: MouseEvent, key: string | number) {
  navigateToFirstChild(String(key));
}

function handleLogin() {
  // 当前标签页跳登录页（URL 保持干净，不带 redirect query）；
  // 登录后回门户而非默认跳工作台——回跳路径通过 auth store 的
  // intendedRedirect 传递，不暴露在 URL 上
  authStore.setIntendedRedirect('/portal/home');
  router.push({ path: '/auth/login' });
}

function handleRegister() {
  // 当前标签页跳注册页
  router.push({ path: '/auth/register' });
}

function handleWorkspace() {
  // 新标签页打开用户工作台，已有同名标签则聚焦不新建
  openOrFocus('/user-dashboard', WORKSPACE_WINDOW_NAME);
}

function handleLogoClick() {
  // 新标签页打开门户首页，已有同名标签则聚焦不新建
  openOrFocus('/portal/home', PORTAL_WINDOW_NAME);
}
</script>

<template>
  <Layout class="portal-layout min-h-screen">
    <!-- 顶部导航 -->
    <Layout.Header
      class="portal-header flex items-center justify-between"
      :style="{ position: 'fixed', top: '0px', left: '0px', width: '100%' }"
    >
      <div class="flex h-full items-center">
        <!-- Logo -->
        <div
          class="portal-logo flex h-full cursor-pointer items-center gap-2 px-6"
          @click="handleLogoClick"
        >
          <div
            class="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600"
          >
            <CloudIcon class="text-sm text-white" />
          </div>
          <span class="text-base font-semibold text-gray-800">{{
            appName
          }}</span>
        </div>

        <!-- 导航菜单：用插槽形式而非 :items，以便在 SubMenu 上监听 @title-click
             （ant-design-vue 4.x 的 items 数据 API 不支持绑定 SubMenu 事件） -->
        <Menu
          v-model:selectedKeys="selectedKeys"
          v-model:openKeys="openKeys"
          mode="horizontal"
          class="portal-nav"
          @click="handleMenuClick"
        >
          <template v-for="item in menuItems" :key="item.key">
            <!-- 有子菜单的一级菜单：点标题跳第一个子菜单 -->
            <SubMenu
              v-if="item.children?.length"
              :key="item.key"
              @title-click="handleTitleClick"
            >
              <template #icon><component :is="item.icon" /></template>
              <template #title>{{ item.label }}</template>
              <MenuItem
                v-for="child in item.children"
                :key="child.key"
              >
                <template #icon><component :is="child.icon" /></template>
                {{ child.label }}
              </MenuItem>
            </SubMenu>
            <!-- 无子菜单的叶子一级菜单：点击直接导航 -->
            <MenuItem v-else :key="item.key">
              <template #icon><component :is="item.icon" /></template>
              {{ item.label }}
            </MenuItem>
          </template>
        </Menu>
      </div>

      <!-- 右侧操作区 -->
      <div class="flex items-center pr-6 gap-3">
        <a class="nav-link" @click="router.push('/portal/docs')">
          <DocIcon class="nav-link-icon" />
          文档
        </a>
        <a class="nav-link" @click="handleWorkspace">
          <DashboardIcon class="nav-link-icon" />
          工作台
        </a>
        <Divider type="vertical" class="!h-4 !mx-1 !border-gray-300" />
        <a class="nav-text-link" @click="handleRegister">注册</a>
        <Button type="primary" @click="handleLogin">
          <LoginIcon class="mr-1" />
          登录
        </Button>
      </div>
    </Layout.Header>

    <!-- 内容区 -->
    <Layout.Content class="portal-content">
      <div class="portal-container mx-auto">
        <router-view />
      </div>
    </Layout.Content>

    <!-- 页脚 -->
    <Layout.Footer class="portal-footer">
      <div class="footer-inner mx-auto max-w-7xl">
        <!-- 服务保障带（4 项横排） -->
        <div class="footer-guarantee">
          <div
            v-for="item in serviceGuarantees"
            :key="item.title"
            class="guarantee-item"
          >
            <div class="guarantee-icon">
              <component :is="item.icon" />
            </div>
            <div class="guarantee-text">
              <div class="guarantee-title">{{ item.title }}</div>
              <div class="guarantee-desc">{{ item.desc }}</div>
            </div>
          </div>
        </div>
        <!-- 品牌区 + 链接区 左右布局 -->
        <div class="footer-main">
          <div class="footer-brand">
            <div class="footer-brand-logo">
              <div
                class="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600"
              >
                <CloudIcon class="text-base text-white" />
              </div>
              <span class="footer-brand-name">{{ appName }}</span>
            </div>
            <p class="footer-brand-desc">
              一站式算力调度与AI开发平台<br />让智能算力触手可及
            </p>
          </div>
          <div class="footer-columns">
            <!-- 算力市场 -->
            <div class="footer-col">
              <div class="footer-col-title">算力市场</div>
              <a
                class="footer-link"
                @click="router.push('/portal/market?tab=container')"
                >容器</a
              >
              <a
                class="footer-link"
                @click="router.push('/portal/market?tab=bare-metal')"
                >裸金属</a
              >
            </div>
            <!-- MaaS -->
            <div class="footer-col">
              <div class="footer-col-title">MaaS</div>
              <a class="footer-link" @click="router.push('/portal/maas/model')"
                >模型</a
              >
              <a
                class="footer-link"
                @click="router.push('/portal/maas/dataset')"
                >数据集</a
              >
            </div>
            <!-- AI开发 -->
            <div class="footer-col">
              <div class="footer-col-title">AI开发</div>
              <a
                class="footer-link"
                @click="router.push('/portal/ai-dev/training')"
                >训练任务</a
              >
              <a
                class="footer-link"
                @click="router.push('/portal/ai-dev/fine-tuning')"
                >模型微调</a
              >
              <a
                class="footer-link"
                @click="router.push('/portal/ai-dev/inference')"
                >推理任务</a
              >
              <a
                class="footer-link"
                @click="router.push('/portal/ai-dev/dev-machine')"
                >开发机</a
              >
            </div>
            <!-- Token市场 -->
            <div class="footer-col">
              <div class="footer-col-title">Token市场</div>
              <a
                class="footer-link"
                @click="router.push('/portal/token-market')"
                >Token购买</a
              >
              <a
                class="footer-link"
                @click="router.push('/portal/token-market')"
                >价格方案</a
              >
            </div>
            <!-- 支持 -->
            <div class="footer-col">
              <div class="footer-col-title">支持</div>
              <a class="footer-link" @click="router.push('/portal/docs')"
                >帮助文档</a
              >
              <a class="footer-link">API文档</a>
              <a class="footer-link">服务协议</a>
              <a class="footer-link">联系我们</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p class="footer-copyright">© 2024 {{ appName }} · 保留所有权利</p>
        </div>
      </div>
    </Layout.Footer>
  </Layout>
</template>

<style scoped>
.portal-layout {
  /* 100vw 突破容器技巧在有垂直滚动条时会多出滚动条宽度，引发横向滚动条；
     兜底裁切横向溢出，避免出现横向滚动条 */
  overflow-x: hidden;
  background: #fff;
}

.portal-header {
  position: fixed !important;
  top: 0;
  left: 0;
  z-index: 100;
  width: 100%;
  height: 56px;
  padding: 0;
  line-height: 56px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
}

.portal-logo {
  margin-right: 8px;
}

.portal-nav {
  :deep(.ant-menu) {
    height: 56px;
    line-height: 56px;
    background: transparent;
    border-bottom: none;
  }

  :deep(.ant-menu-item) {
    top: 0;
    height: 56px;
    padding: 0 20px;
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    line-height: 56px;
    color: #555;
    border-bottom: 2px solid transparent;

    &::after {
      display: none;
    }

    &:hover {
      color: #1a1a2e;
      border-bottom-color: transparent;
    }
  }

  :deep(.ant-menu-item-selected) {
    font-weight: 600;
    color: #1a1a2e !important;
    background: transparent !important;
    border-bottom: 2px solid #1677ff !important;
  }

  :deep(.ant-menu-item .ant-menu-item-icon) {
    font-size: 15px;
    color: inherit;
  }

  :deep(.ant-menu-submenu) {
    top: 0;
    height: 56px;
    padding: 0 20px;
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    line-height: 56px;
    color: #555;

    &:hover {
      color: #1a1a2e;
    }
  }

  :deep(.ant-menu-submenu-selected) {
    font-weight: 600;
    color: #1a1a2e !important;
    border-bottom: 2px solid #1677ff !important;
  }

  :deep(.ant-menu-submenu .ant-menu-item-icon) {
    font-size: 15px;
    color: inherit;
  }
}

:deep(.ant-menu-submenu-popup) {
  .ant-menu-item {
    min-width: 140px;
    height: auto;
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.6;
    color: #555;

    &:hover {
      color: #1677ff;
      background: #f0f5ff;
    }
  }

  .ant-menu-item-selected {
    font-weight: 500;
    color: #1677ff !important;
    background: #f0f5ff !important;
  }

  .ant-menu-item .ant-menu-item-icon {
    margin-right: 8px;
    font-size: 14px;
    color: inherit;
  }
}

/* 右侧导航链接 */
.nav-link {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  font-size: 14px;
  color: #555;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.2s;
}

.nav-link:hover {
  color: #1677ff;
}

.nav-link-icon {
  font-size: 15px;
}

.nav-text-link {
  font-size: 14px;
  color: #1677ff;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.2s;
}

.nav-text-link:hover {
  color: #4096ff;
}

.portal-content {
  min-height: calc(100vh - 56px - 200px);

  /* 顶部固定导航栏高度，避免内容被遮挡 */
  padding-top: 56px;
  background: #f7f8fa;
}

.portal-container {
  max-width: 1400px;
  padding: 0 24px;
}

/* 页脚 */
.portal-footer {
  padding: 40px 24px 24px;
  background: #1a1a2e;
}

.footer-inner {
  width: 100%;
}

/* 服务保障带 */
.footer-guarantee {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  padding-bottom: 32px;
  margin-bottom: 32px;
  border-bottom: 1px solid rgb(255 255 255 / 10%);
}

.guarantee-item {
  display: flex;
  gap: 14px;
  align-items: center;
}

.guarantee-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  font-size: 20px;
  color: #4096ff;
  background: rgb(22 119 255 / 15%);
  border-radius: 12px;
}

.guarantee-title {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.guarantee-desc {
  margin-top: 2px;
  font-size: 12px;
  color: #8c8ca0;
}

.footer-main {
  display: flex;
  gap: 48px;
  align-items: flex-start;
  margin-bottom: 32px;
}

.footer-brand {
  flex-shrink: 0;
  min-width: 200px;
  padding-right: 32px;
  border-right: 1px solid rgb(255 255 255 / 8%);
}

.footer-brand-logo {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;
}

.footer-brand-name {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 0.5px;
}

.footer-brand-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.8;
  color: #8c8ca0;
}

.footer-columns {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(5, 1fr);
  gap: 32px;
}

.footer-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer-col-title {
  margin-bottom: 4px;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.footer-link {
  font-size: 13px;
  color: #8c8ca0;
  cursor: pointer;
  transition: color 0.2s;
}

.footer-link:hover {
  color: #fff;
}

.footer-bottom {
  padding-top: 20px;
  text-align: center;
  border-top: 1px solid rgb(255 255 255 / 10%);
}

.footer-copyright {
  margin: 0;
  font-size: 12px;
  color: #5a5a6e;
}

@media (max-width: 768px) {
  .footer-guarantee {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }

  .footer-main {
    flex-direction: column;
    gap: 24px;
  }

  .footer-brand {
    padding-right: 0;
    padding-bottom: 24px;
    border-right: none;
    border-bottom: 1px solid rgb(255 255 255 / 8%);
  }

  .footer-columns {
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }
}
</style>
