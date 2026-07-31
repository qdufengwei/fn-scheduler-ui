import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

/**
 * 账单详情 - 计费明细动态列测试
 *
 * 不同任务类型展示不同列：
 * - 训练任务: 角色、实例数量、资源规格、GPU数量、CPU(核)、内存(GiB)、基础价格、已产生卡时、已产生费用
 * - 模型微调: 资源规格、GPU数量、CPU(核)、内存(GiB)、基础价格、已产生卡时、已产生费用
 * - 推理服务: 实例数量、资源规格、GPU数量、CPU(核)、内存(GiB)、基础价格、已产生卡时、已产生费用
 * - 开发机:   资源规格、GPU数量、CPU(核)、内存(GiB)、基础价格、已产生卡时、已产生费用
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '../../../../../..');
const ADMIN_BILLING_PATH = resolve(
  PROJECT_ROOT,
  'apps/web-antd/src/views/billing/records/index.vue',
);
const USER_BILLING_PATH = resolve(
  PROJECT_ROOT,
  'apps/web-antd/src/views/user-bill/index.vue',
);
const BILLING_UTILS_PATH = resolve(
  PROJECT_ROOT,
  'apps/web-antd/src/utils/billing.ts',
);

// 各任务类型的计费明细列（不含 dataIndex 映射，仅列名）
const TASK_TYPE_COLUMNS: Record<string, string[]> = {
  训练任务: [
    '角色',
    '实例数量',
    '资源规格',
    'GPU数量',
    'CPU(核)',
    '内存(GiB)',
    '基础价格',
    '已产生卡时',
    '已产生费用',
  ],
  模型微调: [
    '资源规格',
    'GPU数量',
    'CPU(核)',
    '内存(GiB)',
    '基础价格',
    '已产生卡时',
    '已产生费用',
  ],
  推理服务: [
    '实例数量',
    '资源规格',
    'GPU数量',
    'CPU(核)',
    '内存(GiB)',
    '基础价格',
    '已产生卡时',
    '已产生费用',
  ],
  开发机: [
    '资源规格',
    'GPU数量',
    'CPU(核)',
    '内存(GiB)',
    '基础价格',
    '已产生卡时',
    '已产生费用',
  ],
};

describe('getBillingDetailColumns function', () => {
  const billingContent = existsSync(BILLING_UTILS_PATH)
    ? readFileSync(BILLING_UTILS_PATH, 'utf-8')
    : '';

  it('billing.ts should exist', () => {
    expect(existsSync(BILLING_UTILS_PATH)).toBe(true);
  });

  it('should export getBillingDetailColumns function', () => {
    expect(billingContent).toContain('getBillingDetailColumns');
  });

  // 验证函数逻辑 - 检查函数体中各任务类型的列定义字符串
  Object.entries(TASK_TYPE_COLUMNS).forEach(([taskType, cols]) => {
    cols.forEach((col) => {
      it(`"${taskType}" should have "${col}" in column definition`, () => {
        // 列名必须在 getBillingDetailColumns 函数的定义中出现
        const columnDefLine = `{ title: '${col}'`;
        expect(
          billingContent,
          `getBillingDetailColumns 函数缺少 "${col}" 列定义`,
        ).toContain(columnDefLine);
      });
    });
  });
});

describe('admin billing detail - imports getBillingDetailColumns', () => {
  const content = existsSync(ADMIN_BILLING_PATH)
    ? readFileSync(ADMIN_BILLING_PATH, 'utf-8')
    : '';

  it('should import getBillingDetailColumns', () => {
    expect(content).toContain('getBillingDetailColumns');
  });

  it('should use detailRoleColumns for dynamic column rendering', () => {
    expect(content).toContain('detailRoleColumns');
  });

  const expectedBasicInfo = [
    '费用单号',
    '任务名称',
    '任务ID',
    '任务类型',
    '用户',
    '运行时长',
    '总GPU卡时',
    '当前费用',
  ];

  expectedBasicInfo.forEach((field) => {
    it(`should show "${field}" in billing basic info descriptions`, () => {
      expect(content).toContain(field);
    });
  });
});

describe('user billing detail - imports getBillingDetailColumns', () => {
  const content = existsSync(USER_BILLING_PATH)
    ? readFileSync(USER_BILLING_PATH, 'utf-8')
    : '';

  it('should import getBillingDetailColumns', () => {
    expect(content).toContain('getBillingDetailColumns');
  });

  it('should use detailRoleColumns for dynamic column rendering', () => {
    expect(content).toContain('detailRoleColumns');
  });

  it('should show "运行时长" in billing basic info', () => {
    expect(content).toContain('运行时长');
  });

  it('should show "当前费用" in billing basic info', () => {
    expect(content).toContain('当前费用');
  });
});
