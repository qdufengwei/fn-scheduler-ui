# Specification Quality Checklist: 拆分产品管理为规格管理与产品货架

**Purpose**: Validate specification completeness and quality before proceeding to planning **Created**: 2026-08-04 **Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

- 本 spec 是**重构/拆分**性质，描述拆分后两模块的目标设计。spec 中提到的现状实体（如「产品管理合并态」）是作为对照背景，非实现细节泄漏。
- 个别字段名（如 `priced`/`status`）出现于生命周期描述中，属于业务状态语义的保留说明（Assumptions），非强制实现细节——plan 阶段可自由选择数据结构。
- 所有 [NEEDS CLARIFICATION] 标记已在写作中通过「informed guess + Assumptions + Edge Cases 开放问题」方式消解，无需用户回答即可进入 plan。
- **v4 修订（重大）**：spec 范围从「只拆分产品管理」扩展为**整个算力市场模块重构**。基于：用户提供规格管理+产品货架两份页面需求、真实参照系统（智算云途 zsyun.ai4net.cn）容器/裸金属市场页观察、用户确认的 12 项设计定论。主要变化：①拆分为「规格管理」+「产品货架」两章（10章→11章）；②产品=已发布规格+集群，区域=集群统一术语；③匹配归产品层（A方案，规格不碰节点）；④裸金属=规格+集群统一模型（模式整机、库存0或1、带可租至日期）；⑤两层状态（规格发布+产品上架）；⑥市场卡片按规格+集群展示，容器/裸金属统一；⑦门户字段溯源：规格字段/产品字段/节点字段三分（FR-028/SC-006）；⑧规格类型智算/通算释义；⑨驱动版本归算力卡型号属性；⑩加回系统盘/数据盘字段；⑪市场两个Tab（不加虚拟机）。
- 用户故事从 3 个扩到 4 个（新增 US4 用户市场购买），功能需求 39 条（FR-001~039），成功标准 10 条（SC-001~010）。
- 开放问题留待 plan（不阻塞）：①同一规格+集群是否允许多产品共存；②被引用规格改关键属性是否受限；③预购模式语义细则；④配额扣减逻辑；⑤配置平台自有资源关联逻辑；⑥集群离线/售罄市场展示处理；⑦取消发布操作是否提供。
- **v5 修订**：根据用户补充两点（参照系统智算服务页观察）扩 spec：①购买后下游引入「实例」层——购买→订单→资源总览(空闲)→创建实例→容器实例/虚拟机裸金属(运行中)→任务，对齐参照系统，原文档「资源→任务」直连被取代；②订单流程——购买生成简单订单记录(订单号/产品/规格/集群/计费/金额/状态/时间)，不设复杂状态机；③资源总览/容器实例/虚拟机裸金属 归属「智算服务」菜单。新增 FR-040~046（资源总览列表/筛选/创建实例、容器实例列表、实例上跑任务、资源释放、两路径互斥），FR-036~039 重写（订单、资源落地）。关键实体拆分：订单/用户资源/实例/任务 各自独立描述。新增 SC-011/012，更新 SC-007/010。功能需求增至 46 条（FR-001~046）。
- **v6 修订**：补充月结账单。基于：用户要「像电费账单每月1号生成上月」+ TokenMarketplace 已有 monthly-billings 设计 + 参照系统 /workbench/bill 观察（逐笔流水账单，带计费周期）。定调：①月结账单=按月汇总，每月1号自动生成；②外层结构兼容 TokenMarketplace（账单号/账期/总费用/状态），但不实现其汇款+凭证+审批三态支付流程——算力月结仅汇总展示；③明细各自独立（算力卡时 / token用量），只外层账单兼容；④账单两层模型——逐笔费用记录(任务级,现状user-bill)+月结账单(月度汇总)共存。新增 US5（月结账单与逐笔费用记录，P3）、FR-047~053、关键实体(逐笔费用记录FeeRecord/月结账单MonthlyBill)、SC-013/014，更新 SC-010 端到端覆盖。功能需求增至 53 条（FR-001~053），用户故事 5 个。
- **v6.1 自检修复**：通读后发现并修 3 处问题：①Edge Cases 章节标题在插入 US5 时被挤掉，补回 `### Edge Cases` 标题与分隔线（结构断裂修复）；②Input 描述过时（仍写「购买→我的资源→资源使用」），更新为反映实例层/订单/月结账单的完整链路；③订单金额（FR-037 购买时费用）与逐笔费用记录金额（任务使用卡时）口径易混淆，新增 FR-054 与 Assumptions 条目明确：月结账单汇总的是「使用消费」（逐笔费用记录），不汇总订单购买金额；包月/包年周期内使用费已含不重复进月结，按量使用费进月结。功能需求增至 54 条（FR-001~054）。一致性核查通过：FR/SC 编号无真重复、US1~5 齐全、章节结构完整、"我的资源"仅作 Assumptions 对照说明存在。
