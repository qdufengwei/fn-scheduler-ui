# Implementation Plan: 资源总览操作列交互

**Branch**: `002-resource-instance-actions` | **Date**: 2026-08-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-resource-instance-actions/spec.md`

## Summary

为资源总览页面的操作列「创建实例」和「详情」按钮实现完整的交互流程：创建实例抽屉、资源详情抽屉、删除二次确认。参照智算云途平台的训练任务列表页交互模式。

## Technical Context

**Language/Version**: TypeScript 5.x + Vue 3.4+

**Primary Dependencies**: Vue 3 + Vben Admin 5.x + Ant Design Vue 4.x + Pinia

**Storage**: 前端原型，无持久化存储，使用模块级 mock 数据

**Testing**: vue-tsc --noEmit（类型检查），无单元测试框架（原型项目）

**Target Platform**: Web（Chrome/Firefox/Safari）

**Project Type**: Web application（前端原型）

**Performance Goals**: 用户操作响应 < 100ms

**Constraints**: 静态原型，不调用后端 API，所有操作仅更新前端 mock 数据状态

**Scale/Scope**: 3 个交互组件（创建实例抽屉、详情抽屉、删除确认）

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Constitution 是未填充的模板，跳过检查。

## Project Structure

### Documentation (this feature)

```text
specs/002-resource-instance-actions/
├── spec.md              # 功能规格说明书
├── plan.md              # 本文件
├── research.md          # Phase 0 输出
├── data-model.md        # Phase 1 输出
├── quickstart.md        # Phase 1 输出
├── contracts/           # Phase 1 输出
└── tasks.md             # Phase 2 输出（/speckit-tasks 生成）
```

### Source Code (repository root)

```text
apps/web-antd/src/
├── views/
│   └── computing-service/
│       └── resource-overview/
│           ├── index.vue           # 资源总览列表页（修改）
│           ├── CreateInstanceDrawer.vue  # 新增：创建实例抽屉
│           └── ResourceDetailDrawer.vue  # 新增：资源详情抽屉
├── mock/
│   ├── user-resource.ts            # 用户资源 mock（修改）
│   └── instance.ts                 # 实例 mock（修改：新增实例记录）
├── components/
│   └── business/
│       └── list-page-layout.vue    # 复用：列表页布局
└── router/routes/modules/
    └── u0-user-resource.ts         # 路由配置（无改动）
```

**Structure Decision**: 复用现有 Vue Vben Admin monorepo 结构，新增两个抽屉组件到 resource-overview 目录下，修改现有 index.vue 引入交互逻辑。

## Complexity Tracking

无 Constitution 违规需要记录。
