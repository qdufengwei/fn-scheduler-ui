# Implementation Plan: 容器实例操作列增强

**Branch**: `003-container-instance-operations` | **Date**: 2026-08-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-container-instance-operations/spec.md`

## Summary

为容器实例列表页面的操作列实现状态敏感的操作按钮：运行中显示「详情/停止/创建任务」、已停止显示「详情/启动」、异常显示「详情/重启」，并实现详情抽屉和操作确认交互。

## Technical Context

**Language/Version**: TypeScript 5.x + Vue 3.4+

**Primary Dependencies**: Vue 3 + Vben Admin 5.x + Ant Design Vue 4.x + Pinia

**Storage**: 前端原型，无持久化存储，使用模块级 mock 数据

**Testing**: vue-tsc --noEmit（类型检查），无单元测试框架（原型项目）

**Target Platform**: Web（Chrome/Firefox/Safari）

**Project Type**: Web application（前端原型）

**Performance Goals**: 用户操作响应 < 100ms

**Constraints**: 静态原型，不调用后端 API，所有操作仅更新前端 mock 数据状态

**Scale/Scope**: 操作列改造 + 详情抽屉 + 状态变更逻辑

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Constitution 是未填充的模板，跳过检查。

## Project Structure

### Documentation (this feature)

```text
specs/003-container-instance-operations/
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
│       └── container-instance/
│           ├── index.vue           # 容器实例列表页（修改）
│           └── InstanceDetailDrawer.vue  # 新增：实例详情抽屉
├── mock/
│   └── instance.ts                 # 实例 mock（修改：状态变更函数）
└── router/routes/modules/
    └── u0-user-resource.ts         # 路由配置（无改动）
```

**Structure Decision**: 复用现有 Vue Vben Admin monorepo 结构，在 container-instance 目录下新增详情抽屉组件，修改现有 index.vue 增强操作列。

## Complexity Tracking

无 Constitution 违规需要记录。
