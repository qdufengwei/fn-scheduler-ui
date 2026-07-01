import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * 管理员账单管理页面测试
 *
 * 列表展示：费用单号、任务名称、任务ID、任务类型、运行时长、总GPU卡时、当前费用、计费状态、操作（详情、任务）
 * 管理员版多一个 用户/用户ID 列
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

describe('Admin billing records page', () => {
  it('file should exist', () => {
    expect(existsSync(ADMIN_BILLING_PATH)).toBe(true);
  });

  const content = existsSync(ADMIN_BILLING_PATH)
    ? readFileSync(ADMIN_BILLING_PATH, 'utf-8')
    : '';

  const requiredColumns = [
    '费用单号',
    '任务名称',
    '任务ID',
    '任务类型',
    '运行时长',
    '总GPU卡时',
    '当前费用',
    '状态',
    '用户ID',
  ];

  requiredColumns.forEach((col) => {
    it(`should have "${col}" column in list`, () => {
      expect(content).toContain(col);
    });
  });

  it('should have navigation to admin task detail', () => {
    expect(content).toContain('admin-task/latest/detail');
  });

  it('should have both 详情 and 查看任务 action buttons', () => {
    expect(content).toContain('详情');
    expect(content).toContain('查看任务');
  });
});

describe('User billing page - no userId column', () => {
  it('file should exist', () => {
    expect(existsSync(USER_BILLING_PATH)).toBe(true);
  });

  const content = existsSync(USER_BILLING_PATH)
    ? readFileSync(USER_BILLING_PATH, 'utf-8')
    : '';

  it('should NOT have userId column (user sees only their own bills)', () => {
    expect(content).not.toContain('用户ID');
  });
});
