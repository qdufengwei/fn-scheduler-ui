# Tasks: 管理员 - 集群管理

**Input**: Design documents from `specs/008-admin-cluster-management/`

**Prerequisites**: plan.md, spec.md, data-model.md, quickstart.md

**Tests**: 本项目为前端原型，不包含测试任务。如需添加测试，可在实现阶段补充。

**Organization**: 单用户故事项目 - 所有任务按执行顺序组织

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可并行执行（不同文件，无依赖）
- **[Story]**: 本项目仅一个用户故事，无需标注
- Include exact file paths in descriptions

## Path Conventions

本项目为单页面前端应用，路径以 `apps/web-antd/src/` 为根：

- 路由配置：`router/routes/modules/`
- Mock 数据：`mock/`
- 视图组件：`views/`

---

## Phase 1: Setup (共享基础设施)

**Purpose**: 项目环境准备和依赖确认

- [x] T001 确认项目依赖已安装 (pnpm install)
- [x] T002 [P] 参考现有管理员路由 (a4-admin-ai-asset.ts, a5-admin-apikey.ts) 了解路由配置格式
- [x] T003 [P] 参考现有 Mock 数据文件 (src/mock/cluster.ts) 了解数据结构

---

## Phase 2: Foundational (阻塞式前置任务)

**Purpose**: 核心基础设施，必须在用户故事实现前完成

**⚠️ CRITICAL**: 此阶段完成后才能开始页面实现

- [x] T004 [P] 创建类型定义文件 `apps/web-antd/src/mock/types.ts` (定义 ClusterInfo, ClusterStatus)
- [x] T005 [P] 创建 Mock 数据文件 `apps/web-antd/src/mock/admin-cluster.ts` (至少 10 条数据)
- [x] T006 参考现有 ListPageLayout 组件用法 (搜索现有页面如何使用)

**Checkpoint**: 基础数据 ready - 页面实现可以开始

---

## Phase 3: 用户故事 - 集群管理页面 (Priority: P1) 🎯 MVP

**Goal**: 实现完整的集群管理页面，包含表格展示、搜索、分页功能

**Independent Test**: 启动开发服务器，访问 `/admin-cluster/cluster` 路由，验证页面功能

### 路由配置

- [x] T007 [P] 创建路由文件 `apps/web-antd/src/router/routes/modules/a7-admin-cluster.ts`
  - 配置管理员权限 `authority: ['admin']`
  - 配置菜单图标和标题
  - 配置路由路径 `/admin-cluster/cluster`

### Mock 数据服务

- [x] T008 [P] 创建数据服务函数 `apps/web-antd/src/mock/admin-cluster.ts`
  - `getClusters(params)`: 获取集群列表（支持分页、搜索）
  - `getClusterById(id)`: 按 ID 获取集群
  - `searchClustersByName(name)`: 按名称搜索

### 页面组件实现

- [x] T009 [P] 创建页面目录 `apps/web-antd/src/views/admin-cluster/`
- [x] T010 创建主页面组件 `apps/web-antd/src/views/admin-cluster/index.vue`
  - 使用 ListPageLayout 组件作为页面容器
  - 实现顶部搜索区域（集群名称搜索框）
  - 实现数据表格（10 个字段）
  - 实现分页组件
- [x] T011 [P] 实现状态标签样式映射（运行中 - 绿色、离线 - 红色、维护中 - 橙色）
- [x] T012 [P] 实现数值格式化（CPU 核数、内存 GB、磁盘 TB）
- [x] T013 [P] 实现节点数量点击跳转功能（跳转到节点管理页面）

### 功能完善

- [x] T014 实现搜索过滤功能（实时过滤集群名称）
- [x] T015 实现分页切换功能（10/20/50 条/页，翻页）
- [x] T016 实现刷新功能（手动刷新按钮）

**Checkpoint**: 集群管理页面功能完整，可独立测试

---

## Phase 4: 验证与优化

**Purpose**: 代码质量检查和功能验证

- [x] T017 [P] 运行类型检查 `pnpm check:type` - 确保无类型错误
- [x] T018 [P] 运行代码检查 `pnpm lint` - 确保无 lint 错误（新增文件无错误）
- [ ] T019 [P] 运行格式化 `pnpm format` - 确保代码风格一致
- [ ] T020 启动开发服务器并手动验证页面功能
- [ ] T021 对照参照系统验证 UI 风格一致性
  - 参照 URL: http://192.168.6.165:8880/scheduler/#/cluster-resource/cluster

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: 跨功能改进和文档更新

- [ ] T022 [P] 更新 README.md 或相关文档（如有需要）
- [ ] T023 代码审查和重构（优化代码结构、移除冗余代码）
- [ ] T024 性能优化（确保页面加载 < 1 秒，搜索响应 < 300 毫秒）

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 无依赖 - 可立即开始
- **Foundational (Phase 2)**: 依赖 Setup 完成 - 阻塞所有用户故事
- **User Story (Phase 3)**: 依赖 Foundational 完成
- **验证 (Phase 4)**: 依赖用户故事完成
- **Polish (Phase 5)**: 依赖验证完成

### Within Each Phase

**Setup (Phase 1)**:

- T001 可独立执行
- T002, T003 可并行执行

**Foundational (Phase 2)**:

- T004, T005 可并行执行（不同类型文件）
- T006 依赖 T002 完成（需要先了解现有路由格式）

**User Story (Phase 3)**:

- T007 (路由) 可独立执行
- T008 (Mock 数据服务) 依赖 T005 (Mock 数据) 完成
- T009 (目录创建) 可独立执行
- T010 (主组件) 依赖 T006, T007, T008, T009 完成
- T011, T012, T013 可并行执行（不同功能模块）
- T014, T015, T016 依赖 T010 完成

**验证 (Phase 4)**:

- T017, T018, T019 可并行执行
- T020 依赖 T014, T015, T016 完成
- T021 依赖 T020 完成

### Parallel Opportunities

```bash
# Setup 阶段可并行：
Task: "T002 参考现有管理员路由"
Task: "T003 参考现有 Mock 数据文件"

# Foundational 阶段可并行：
Task: "T004 创建类型定义"
Task: "T005 创建 Mock 数据文件"

# User Story 阶段可并行：
Task: "T007 创建路由配置"
Task: "T008 创建数据服务函数"
Task: "T009 创建页面目录"
Task: "T011 实现状态标签样式"
Task: "T012 实现数值格式化"
Task: "T013 实现节点点击跳转"

# 验证阶段可并行：
Task: "T017 类型检查"
Task: "T018 代码检查"
Task: "T019 格式化"
```

---

## Parallel Example: Foundational Phase

```bash
# Launch T004 and T005 together:
Task: "T004 [P] 创建类型定义文件 apps/web-antd/src/mock/types.ts"
Task: "T005 [P] 创建 Mock 数据文件 apps/web-antd/src/mock/admin-cluster.ts"
```

---

## Parallel Example: User Story Phase

```bash
# Launch all independent tasks together:
Task: "T007 [P] 创建路由配置"
Task: "T008 [P] 创建数据服务函数"
Task: "T009 [P] 创建页面目录"
Task: "T011 [P] 实现状态标签样式"
Task: "T012 [P] 实现数值格式化"
Task: "T013 [P] 实现节点点击跳转"

# After T010 completes, launch:
Task: "T014 实现搜索过滤"
Task: "T015 实现分页切换"
Task: "T016 实现刷新功能"
```

---

## Implementation Strategy

### MVP First (单用户故事)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: 用户故事实现
4. **STOP and VALIDATE**: 测试页面功能
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → 基础数据 ready
2. 路由配置 → 路由 ready
3. Mock 数据 → 数据 ready
4. 页面组件 → 页面可展示
5. 功能完善 → 搜索、分页、刷新 ready
6. 验证 → 功能完整

---

## Notes

- [P] 任务 = 不同文件，无依赖，可并行执行
- 每个阶段完成后应提交代码
- 在 T020 验证时可停止并演示 MVP
- 避免：模糊任务、同文件冲突、跨阶段依赖

---

## Task Summary

| Phase        | Task Count | Description |
| ------------ | ---------- | ----------- |
| Setup        | 3          | 环境准备    |
| Foundational | 3          | 基础数据    |
| User Story   | 10         | 页面实现    |
| 验证         | 5          | 代码检查    |
| Polish       | 3          | 优化改进    |
| **Total**    | **24**     |             |

**MVP Scope**: Phase 1 + Phase 2 + T007~T013 (路由 +Mock+ 基础页面) = 约 13 个任务
