# Implementation Plan: 资源总览页面字段对齐

**Branch**: `004-resource-overview-field-align` | **Date**: 2026-08-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/004-resource-overview-field-align/spec.md`

## Summary

将资源总览页面字段与参考系统（智算云途）对齐：补全规格字段（系统盘/数据盘）、采用"总量 (单卡规格 x 卡数)"格式、状态文案改为"空闲/已占用"、筛选项改为"资源名称/资源状态"、新增"租用新资源"工具栏按钮、创建实例按钮改为禁用而非隐藏、时间字段改为"下单时间"。

## Technical Context

**Language/Version**: TypeScript 5.x + Vue 3.4+

**Primary Dependencies**: Vue 3 + Vben Admin 5.x + Ant Design Vue 4.x + Pinia

**Storage**: 前端原型，无持久化存储，使用模块级 mock 数据

**Testing**: vue-tsc --noEmit（类型检查），无单元测试框架（原型项目）

**Target Platform**: Web（Chrome/Firefox/Safari）

**Project Type**: Web application（前端原型）

**Performance Goals**: 用户操作响应 < 100ms

**Constraints**: 静态原型，不调用后端 API，所有操作仅更新前端 mock 数据状态

**Scale/Scope**: 资源总览页面字段展示与交互对齐

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Constitution 是未填充的模板，跳过检查。

## Project Structure

### Documentation (this feature)

```text
specs/004-resource-overview-field-align/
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
│           ├── index.vue           # 资源总览列表页（修改：字段对齐）
│           ├── CreateInstanceDrawer.vue  # 已有（修改：状态文案）
│           └── ResourceDetailDrawer.vue  # 已有（修改：字段对齐）
├── mock/
│   ├── user-resource.ts            # 用户资源 mock（修改：状态文案）
│   └── spec.ts                     # 规格 mock（已有系统盘/数据盘字段，无需改）
└── router/routes/
    └── core.ts                     # 算力市场路由（/portal/market，无需改）
```

**Structure Decision**: 复用现有结构，主要修改 resource-overview/index.vue 和两个抽屉组件，补充规格字段展示。规格的系统盘/数据盘/单卡显存字段已在 spec.ts 中定义，通过 specId 查询即可。

## Complexity Tracking

无 Constitution 违规需要记录。
