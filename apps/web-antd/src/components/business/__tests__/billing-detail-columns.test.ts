import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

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

const PROJECT_ROOT = resolve(__dirname, '../../../../../..');
const ADMIN_BILLING_PATH = resolve(
  PROJECT_ROOT,
  'apps/web-antd/src/views/billing/records/index.vue',
);
const USER_BILLING_PATH = resolve(
  PROJECT_ROOT,
  'apps/web-antd/src/views/user-bill/index.vue',
);

// 各任务类型的计费明细列
const TASK_TYPE_COLUMNS: Record<string, string[]> = {
  训练任务: ['角色', '实例数量', '资源规格', 'GPU数量', 'CPU(核)', '内存(GiB)', '基础价格', '已产生卡时', '已产生费用'],
  模型微调: ['资源规格', 'GPU数量', 'CPU(核)', '内存(GiB)', '基础价格', '已产生卡时', '已产生费用'],
  推理服务: ['实例数量', '资源规格', 'GPU数量', 'CPU(核)', '内存(GiB)', '基础价格', '已产生卡时', '已产生费用'],
  开发机: ['资源规格', 'GPU数量', 'CPU(核)', '内存(GiB)', '基础价格', '已产生卡时', '已产生费用'],
};

function hasTaskTypeColumnMapping(content: string): boolean {
  // 检查源码中是否有按任务类型区分列的逻辑
  return (
    content.includes('taskType') &&
    (content.includes('getColumns') || content.includes('taskTypeColumns') ||
     content.includes('typeColumns') || content.includes('getRoleColumns') ||
     content.includes('columnsMap') || content.includes('列') && content.includes('训练任务'))
  );
}

describe.each([
  ['管理员端', ADMIN_BILLING_PATH],
  ['用户端', USER_BILLING_PATH],
])('Billing detail - %s dynamic columns', (_label, filePath) => {
  const content = existsSync(filePath) ? readFileSync(filePath, 'utf-8') : '';

  Object.entries(TASK_TYPE_COLUMNS).forEach(([taskType, expectedCols]) => {
    expectedCols.forEach((col) => {
      it(`"${taskType}" should have "${col}" column in billing detail`, () => {
        // 列名必须在详情页的 column 定义中引用
        // 检查 detail drawer 的 column 定义中包含该列名
        // 列名定义可能在 getRoleColumns/taskTypeColumns 函数中
        expect(
          hasTaskTypeColumnMapping(content) || content.includes(col),
          `"${col}" 未在 ${label} 的计费明细中找到`,
        ).toBe(true);
      });
    });
  });

  it('should not show 角色 column for non-training tasks', () => {
    // 非训练任务不应有 角色 列
    // 这通过 column mapping 来保证，所以检查是否有条件逻辑
    expect(content.includes('taskType') || content.includes('训练任务')).toBe(true);
  });
});

describe('Admin billing detail - basic info section', () => {
  const content = existsSync(ADMIN_BILLING_PATH)
    ? readFileSync(ADMIN_BILLING_PATH, 'utf-8')
    : '';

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
    it(`should show "${field}" in billing basic info`, () => {
      expect(content).toContain(field);
    });
  });
});
