import type { RouteRecordRaw } from 'vue-router';

/**
 * 我的资源 —— 用户购买后落地的算力资源与实例。
 *
 * 重构后（见 spec FR-039~044）拆为三层页面：
 * - 资源总览：购买后落地的空闲算力（user-resource mock），可创建实例
 * - 容器实例：资源启动后的容器运行态
 * - 虚拟机/裸金属：裸金属实例运行态
 *
 * 原 views/user-resource/index.vue（基于 order 的旧资源页）退役，
 * 由 computing-service/resource-overview 接替，旧文件暂留待清理。
 */
const routes: RouteRecordRaw[] = [
  {
    meta: {
      authority: ['user'],
      icon: 'lucide:cpu',
      order: 1,
      title: '我的资源',
    },
    name: 'UserResource',
    path: '/user-resource',
    redirect: '/user-resource/overview',
    children: [
      {
        component: () =>
          import('#/views/computing-service/resource-overview/index.vue'),
        meta: {
          icon: 'lucide:layout-grid',
          title: '资源总览',
        },
        name: 'UserResourceOverview',
        path: '/user-resource/overview',
      },
      {
        component: () =>
          import('#/views/computing-service/container-instance/index.vue'),
        meta: {
          icon: 'lucide:box',
          title: '容器实例',
        },
        name: 'UserContainerInstance',
        path: '/user-resource/container-instance',
      },
      {
        component: () =>
          import('#/views/computing-service/bare-metal/index.vue'),
        meta: {
          icon: 'lucide:hard-drive',
          title: '虚拟机/裸金属',
        },
        name: 'UserBareMetalInstance',
        path: '/user-resource/bare-metal',
      },
    ],
  },
];

export default routes;
