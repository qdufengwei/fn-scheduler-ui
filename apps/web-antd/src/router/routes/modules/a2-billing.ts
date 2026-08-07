import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      authority: ['admin'],
      icon: 'lucide:wallet',
      order: 3,
      title: '计费管理',
    },
    name: 'Billing',
    path: '/billing',
    children: [
      {
        component: () => import('#/views/billing/revenue/index.vue'),
        meta: {
          icon: 'lucide:trending-up',
          title: '收益',
        },
        name: 'Revenue',
        path: '/billing/revenue',
      },
      {
        component: () => import('#/views/billing/spec/index.vue'),
        meta: {
          icon: 'lucide:layout-template',
          title: '规格管理',
        },
        name: 'BillingSpec',
        path: '/billing/spec',
      },
      {
        component: () => import('#/views/billing/shelf/index.vue'),
        meta: {
          icon: 'lucide:package',
          title: '产品货架',
        },
        name: 'BillingShelf',
        path: '/billing/shelf',
      },
      {
        component: () => import('#/views/billing/records/index.vue'),
        meta: {
          icon: 'lucide:receipt-text',
          title: '费用记录',
        },
        name: 'BillingRecords',
        path: '/billing/records',
      },
    ],
  },
];

export default routes;
