import type { RouteRecordRaw } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';

import { $t } from '#/locales';

const BasicLayout = () => import('#/layouts/basic.vue');
const AuthPageLayout = () => import('#/layouts/auth.vue');
const PortalLayout = () => import('#/layouts/portal.vue');
/** 全局404页面 */
const fallbackNotFoundRoute: RouteRecordRaw = {
  component: () => import('#/views/_core/fallback/not-found.vue'),
  meta: {
    hideInBreadcrumb: true,
    hideInMenu: true,
    hideInTab: true,
    title: '404',
  },
  name: 'FallbackNotFound',
  path: '/:path(.*)*',
};

/** 基本路由，这些路由是必须存在的 */
const coreRoutes: RouteRecordRaw[] = [
  /**
   * 根路由
   * 使用基础布局，作为所有页面的父级容器，子级就不必配置BasicLayout。
   * 此路由必须存在，且不应修改
   */
  {
    component: BasicLayout,
    meta: {
      hideInBreadcrumb: true,
      title: 'Root',
    },
    name: 'Root',
    path: '/',
    redirect: preferences.app.defaultHomePath,
    children: [],
  },
  {
    component: AuthPageLayout,
    meta: {
      hideInTab: true,
      title: 'Authentication',
    },
    name: 'Authentication',
    path: '/auth',
    redirect: LOGIN_PATH,
    children: [
      {
        name: 'Login',
        path: 'login',
        component: () => import('#/views/_core/authentication/login.vue'),
        meta: {
          title: $t('page.auth.login'),
        },
      },
      {
        name: 'CodeLogin',
        path: 'code-login',
        component: () => import('#/views/_core/authentication/code-login.vue'),
        meta: {
          title: $t('page.auth.codeLogin'),
        },
      },
      {
        name: 'QrCodeLogin',
        path: 'qrcode-login',
        component: () =>
          import('#/views/_core/authentication/qrcode-login.vue'),
        meta: {
          title: $t('page.auth.qrCodeLogin'),
        },
      },
      {
        name: 'ForgetPassword',
        path: 'forget-password',
        component: () =>
          import('#/views/_core/authentication/forget-password.vue'),
        meta: {
          title: $t('page.auth.forgetPassword'),
        },
      },
      {
        name: 'Register',
        path: 'register',
        component: () => import('#/views/_core/authentication/register.vue'),
        meta: {
          title: $t('page.auth.register'),
        },
      },
    ],
  },
  /** 门户路由 - 无需登录即可访问 */
  {
    component: PortalLayout,
    meta: {
      hideInTab: true,
      title: 'Portal',
    },
    name: 'Portal',
    path: '/portal',
    redirect: '/portal/home',
    children: [
      {
        name: 'PortalHome',
        path: 'home',
        component: () => import('#/views/portal/home/index.vue'),
        meta: {
          hideInMenu: true,
          ignoreAccess: true,
          title: '首页',
        },
      },
      {
        name: 'PortalMarket',
        path: 'market',
        component: () => import('#/views/portal/market/index.vue'),
        meta: {
          ignoreAccess: true,
          title: '算力市场',
        },
      },
      {
        name: 'PortalMaasModel',
        path: 'maas/model',
        component: () => import('#/views/portal/maas/model/index.vue'),
        meta: {
          ignoreAccess: true,
          title: 'MaaS-模型',
        },
      },
      {
        name: 'PortalMaasModelDetail',
        path: 'maas/model/:id',
        component: () => import('#/views/portal/maas/model/detail.vue'),
        meta: {
          ignoreAccess: true,
          title: '模型详情',
        },
      },
      {
        name: 'PortalMaasDataset',
        path: 'maas/dataset',
        component: () => import('#/views/portal/maas/dataset/index.vue'),
        meta: {
          ignoreAccess: true,
          title: 'MaaS-数据集',
        },
      },
      {
        name: 'PortalMaasDatasetDetail',
        path: 'maas/dataset/:id',
        component: () => import('#/views/portal/maas/dataset/detail.vue'),
        meta: {
          ignoreAccess: true,
          title: '数据集详情',
        },
      },
      {
        name: 'PortalAiDev',
        path: 'ai-dev',
        component: () => import('#/views/portal/ai-dev/index.vue'),
        meta: {
          ignoreAccess: true,
          title: 'AI开发',
        },
      },
      {
        name: 'PortalAiDevTraining',
        path: 'ai-dev/training',
        component: () => import('#/views/portal/ai-dev/training.vue'),
        meta: {
          ignoreAccess: true,
          title: '训练任务',
        },
      },
      {
        name: 'PortalAiDevFineTuning',
        path: 'ai-dev/fine-tuning',
        component: () => import('#/views/portal/ai-dev/fine-tuning.vue'),
        meta: {
          ignoreAccess: true,
          title: '模型微调',
        },
      },
      {
        name: 'PortalAiDevInference',
        path: 'ai-dev/inference',
        component: () => import('#/views/portal/ai-dev/inference.vue'),
        meta: {
          ignoreAccess: true,
          title: '推理任务',
        },
      },
      {
        name: 'PortalAiDevDevMachine',
        path: 'ai-dev/dev-machine',
        component: () => import('#/views/portal/ai-dev/dev-machine.vue'),
        meta: {
          ignoreAccess: true,
          title: '开发机',
        },
      },
      {
        name: 'PortalTokenMarket',
        path: 'token-market',
        component: () => import('#/views/portal/token-market/index.vue'),
        meta: {
          ignoreAccess: true,
          title: 'Token市场',
        },
      },
      {
        name: 'PortalDocs',
        path: 'docs',
        component: () => import('#/views/portal/docs/index.vue'),
        meta: {
          ignoreAccess: true,
          title: '文档',
        },
      },
      {
        name: 'PortalWorkspace',
        path: 'workspace',
        component: () => import('#/views/portal/workspace/index.vue'),
        meta: {
          ignoreAccess: true,
          title: '工作台',
        },
      },
    ],
  },
];

export { coreRoutes, fallbackNotFoundRoute };
