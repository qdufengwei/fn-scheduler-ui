import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    component: () => import('#/views/user-dashboard/index.vue'),
    meta: {
      // 工作台概览页是门户「工作台」入口的落地页，对所有已登录角色开放，
      // 避免 admin 等非 user 角色从门户点工作台时因无权限而 404
      authority: ['user', 'admin'],
      icon: 'lucide:layout-dashboard',
      order: 0,
      title: '概览',
    },
    name: 'UserDashboard',
    path: '/user-dashboard',
  },
];

export default routes;
