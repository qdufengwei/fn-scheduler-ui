# Implementation Plan: 管理员 - 集群管理

**Branch**: `008-admin-cluster-management` | **Date**: 2026-08-07 | **Spec**: [specs/008-admin-cluster-management/spec.md](../spec.md)

## Summary

在管理员菜单下新增「集群管理」页面，复制参照系统中「集群资源 > 集群管理」页面的完整功能。技术实现包括：

- 创建路由配置（管理员权限）
- 实现集群列表页面组件
- 创建 Mock 数据文件
- 复用现有 ListPageLayout 组件和 Ant Design Vue 表格组件

## Technical Context

**Language/Version**: TypeScript 5.x, Vue 3.x

**Primary Dependencies**:

- Vue 3 + TypeScript
- Ant Design Vue (表格、搜索框、分页组件)
- Vben Admin 框架组件 (ListPageLayout, Page)

**Storage**: N/A (前端原型，使用 Mock 数据)

**Testing**: Vitest (项目使用 `vitest.config.ts`)

**Target Platform**: Web 浏览器 (桌面端管理后台)

**Project Type**: 前端管理后台 (Vue 3 + Vben Admin)

**Performance Goals**:

- 页面加载 < 1 秒
- 搜索响应 < 300 毫秒

**Constraints**:

- 不使用 Local Storage
- 仅中文，无需国际化
- Mock 数据模式，不调用真实 API

**Scale/Scope**:

- 单页面实现
- 1 个路由配置
- 1 个视图组件
- 1 个 Mock 数据文件

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

项目宪法文件为空模板，无特殊约束。遵循项目现有规范：

- ✅ 使用 ListPageLayout 复用现有布局
- ✅ Mock 数据放在 `src/mock/` 目录
- ✅ 路由配置遵循现有 `a*-admin-*` 模式
- ✅ 权限配置使用 `authority: ['admin']`

## Project Structure

### Documentation (this feature)

```text
specs/008-admin-cluster-management/
├── plan.md              # This file
├── research.md          # Phase 0 output (无待澄清事项，跳过)
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (不适用，纯前端页面)
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
apps/web-antd/
├── src/
│   ├── router/routes/modules/
│   │   └── a7-admin-cluster.ts    # 新增：管理员集群管理路由
│   ├── mock/
│   │   └── admin-cluster.ts       # 新增：集群 Mock 数据
│   └── views/
│       └── admin-cluster/
│           └── index.vue          # 新增：集群管理页面组件
```

**Structure Decision**:

- 路由文件命名为 `a7-admin-cluster.ts`，延续现有管理员路由命名规范（a4/a5/a6 之后）
- Mock 数据文件放在 `src/mock/` 目录，与现有 `cluster.ts` 并列
- 视图组件放在 `src/views/admin-cluster/` 目录，保持单一页面结构

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

本功能为直接复制已有页面，无复杂度违反事项。

## Phase 0: Research

**Status**: SKIPPED - 规范文档无待澄清事项

所有技术细节已明确：

- 技术栈：Vue 3 + TypeScript + Ant Design Vue + Vben Admin
- 页面结构：列表页布局 + 表格
- 数据源：Mock 数据
- 权限：管理员专属

## Phase 1: Design & Contracts

### Data Model

集群数据结构（来自 spec.md）：

```typescript
interface ClusterInfo {
  id: number; // 集群 ID
  name: string; // 集群名称
  region: string; // 区域
  group: string; // 集群分组
  provider: string; // 供应商
  nodeCount: number; // 节点数量
  cpuTotal: number; // CPU 总数（核）
  memoryTotal: number; // 内存总量（GB）
  diskTotal: number; // 磁盘总量（TB）
  status: '运行中' | '离线' | '维护中';
  createdAt: string; // ISO 8601 格式
}
```

### Contracts

纯前端页面项目，无外部接口契约。

### Quickstart Validation

验证步骤详见 `quickstart.md`：

1. 启动开发服务器
2. 访问管理员集群管理页面
3. 验证表格展示、搜索、分页功能

## Implementation Phases

### Phase 1: 基础实现

1. 创建 Mock 数据文件 `src/mock/admin-cluster.ts`
2. 创建路由配置 `src/router/routes/modules/a7-admin-cluster.ts`
3. 创建页面组件 `src/views/admin-cluster/index.vue`

### Phase 2: 功能完善

4. 实现搜索过滤功能
5. 实现分页功能
6. 实现节点数量点击跳转

### Phase 3: 验证

7. 类型检查 (`pnpm check:type`)
8. 代码检查 (`pnpm lint`)
9. 功能验证 (开发服务器手动测试)

## Risks & Mitigation

| Risk                        | Impact | Mitigation                  |
| --------------------------- | ------ | --------------------------- |
| ListPageLayout 组件接口变化 | 中     | 参考现有页面用法            |
| 路由权限配置错误            | 高     | 参照 a4-admin-\* 等现有路由 |
| Mock 数据格式不一致         | 低     | 参照现有 cluster.ts         |

## Success Criteria

1. ✅ 页面可正常访问（管理员权限）
2. ✅ 表格正确展示 10 个字段
3. ✅ 搜索功能正常工作
4. ✅ 分页功能正常工作
5. ✅ UI 风格与现有页面一致
