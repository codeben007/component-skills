---
name: cts-ui
description: "Integrate and use the cts-ui Vue 2 component library. Use for cts-ui setup, cts-table/vxe-table integration, standard list pages, or questions about cts-* components, v-transfer-dom, formateValue, querystring, and activityJump."
---

# cts-ui 组件库对接

基于 Vue 2 的企业级业务 UI 组件库，聚焦收费 / 高速营运类系统的表格、搜索、弹层等高频场景。底层依赖 vxe-table（表格）与 element-ui（搜索 / 弹层 / 分页等）。

## 知识源与读取规则

将 `references/docs/cts-ui/` 作为本 skill 随附的**可移植文档快照**。它是普通目录与普通文件，不使用软链接；在没有 cts-ui 源码的其他项目中，直接从该目录读取文档。

按以下规则解析文档位置：

1. 若当前仓库同时存在 `docs/cts-ui/` 与 `packages/cts-table/table.vue`，视为 cts-ui 源码仓库，优先读取根目录 `docs/cts-ui/`；
2. 其他项目使用时，读取本 skill 的 `references/docs/cts-ui/`；
3. 本文下方写作 `DOCS/<文件>` 时，`DOCS` 指上述解析结果。

按以下优先级判断事实：

1. 当前项目中可用的 cts-ui 源码、`src/index.js` 与 `package.json`（实际运行行为）；
2. `DOCS/`（公开 API、使用限制、示例）；
3. 当前项目的 `examples/`（可参考的演示用法，不视为 API 定义）。

每次回答或修改前执行以下流程：

1. 根据任务从下方导航定位并 Read 最少必要的文档；
2. 对 props、events、slots、methods、安装方式等精确 API，使用 `rg` 定位并 Read 对应源码；
3. 文档与源码不一致时，以源码为准，明确说明差异；在 cts-ui 源码仓库中只编辑根目录 `docs/cts-ui/`，并在同一任务内同步更新本 skill 快照；
4. 输出时给出所依据的文档路径；不要凭记忆补全未读取的 API。

> 不要把整套文档预加载进上下文；按问题读取 `DOCS/` 下的单个组件页，必要时再读取 `application-guide.md` 的对应章节。

## 接入三步(先做这个)

新项目接入或检查现有接入是否规范,按顺序:

1. **装依赖 + 对齐版本** —— Read `DOCS/installation.md`。`vxe-table` / `xe-utils` 需与当前实现匹配（1.2.0-alpha.3 使用 vxe-table 3.8.28）。区分“运行时前置依赖”和 npm 的实际 `peerDependencies` 声明。
2. **引入样式 + 注册组件** —— Read `DOCS/quickstart.md`。样式顺序为 `element-ui → vxe-table → cts-ui`。`cts-table` 的 install 内部会注册 `VXETable`；项目若已手动注册可保留，但不是强制前置步骤。
3. **真实项目额外挂载** —— Read `DOCS/application-guide.md` 第一节。仅 `$formateValue` 属于 cts-ui 工具使用方式；`$companyWidth`、`$interfaces`、`$CONSTANT` 等均为业务项目约定，不能当作库能力承诺。

## 组件速查(按场景定位文档)

| 要做什么 | 用哪个组件 | 看哪个文档 |
| --- | --- | --- |
| 数据表格(列拖拽/显隐/缓存/多级表头/合并/树形/复选框/单选/打印/行内编辑) | `<cts-table>` | `DOCS/components/cts-table.md` |
| 搜索栏(栅格自适应/折叠展开/校验) | `<cts-search>` + `<cts-search-item>` | `DOCS/components/cts-search.md` + `cts-search-item.md` |
| 弹窗(流式高度/全屏/自定义 footer/header) | `<cts-dialog>` | `DOCS/components/cts-dialog.md` |
| 右侧滑出面板(详情/抽屉) | `<cts-slide>` | `DOCS/components/cts-slide.md` |
| 信息分组卡片 | `<cts-card>` | `DOCS/components/cts-card.md` |
| 分页 | `<cts-pagination>` | `DOCS/components/cts-pagination.md` |
| 折叠面板 | `<cts-collapse>` + `<cts-collapse-item>` | `DOCS/components/cts-collapse.md` |
| 状态徽标 | `<cts-badge>` | `DOCS/components/cts-badge.md` |
| DOM 传送到 body(解决 z-index/遮罩层叠) | `v-transfer-dom` | `DOCS/directives.md` |
| 金额/数值格式化、querystring、业务跳转 | `formateValue` / `querystring` / `activityJump` | `DOCS/utils.md` |

## 高频对接模式(直接抄)

这些是生产可用写法，完整代码在 `DOCS/application-guide.md` 对应章节，需要时 Read 取用：

- **标准列表页**: cts-search + CtsTable + ctsPagination 三件套,外层 flex 列布局 → application-guide 第二节
- **CtsTable 进阶**: 前端分页 slice / JSX 渲染列 / 金额格式化列 / 多级表头 + 列持久化 + 运行时动态显隐列 / 行内编辑 → application-guide 第三节 + cts-table.md「进阶用法」
- **ctsSlide**: 新增编辑表单 / 详情面板嵌业务子组件 / 详情内嵌多个 CtsTable + 关闭重置 → application-guide 第四节
- **ctsCard**: 多区块分组 / 自定义 title slot + 内嵌 CtsTable → application-guide 第五节
- **ctsDialog**: 小型表单弹窗 + customDialogClass 穿透样式 / props 双向同步支持 v-model / top="0px" 全屏式 → application-guide 第六节
- **Composition API**: defineComponent + setup + reactive 写法 → application-guide 第八节
- **最佳实践速查表**: 一表对照所有场景的推荐做法 → application-guide 第九节

## 对接 AI 的工作守则

- **版本零矛盾**: 使用前先 Read `DOCS/installation.md`；若当前项目含源码，再与 `package.json` 复核。不要混用旧的 1.1.5 / 3.6.17 示例。
- **cts-table 透传心智模型**: `<cts-table>` 内部是 `<vxe-grid ref="xGrid">`。cts 自定义属性走 cts props；其余未声明属性经 `v-bind="$attrs"` 透传，事件经 `v-on="$listeners"` 透传。Read `cts-table.md` 的“透传”与“注意事项”后再写代码：`data`、`row-class-name`、`show-footer` 等受到合并逻辑限制，`can-drag` 与 `is-multiple-sort` 当前也不是可靠开关。
- **别混淆两个工具库**: `formateValue` / `querystring` / `activityJump` 随 cts-ui 导出;`cts-utils`(float/url/visibleListener/loadScript)是**独立 npm 包**,与 cts-ui 无依赖,需单独安装,API 不同。
- **`ctsTableSortTitle`** 随 cts-table install 全局注册,是内部辅助组件(排序标题),文档未单独说明,业务通常不直接用。
- **生成代码前**: 若不确定某 prop、事件或方法签名，先 Read 对应组件文档的 Props / Events / Methods 表，再用源码复核；不要凭印象。
- **已知实现限制**: Read 组件页的“当前实现限制”或“注意事项”。特别是 `cts-badge` 的 `type` / `dot`、`cts-card` 的部分区域 prop、`cts-slide` 的 `styles`、`cts-search-item` 的 `required`，均不能按名称推断为已完整实现。

## 常被问到的

- **怎么只引入部分组件?** → quickstart.md「按需引入」
- **cts-table 列配置缓存不刷新?** → 改了列必须更新 `version` prop
- **cts-search 校验怎么触发?** → `this.$refs.searchForm.$children[0].validate(...)`
- **弹窗样式穿不透?** → 用 `customDialogClass`(拼到 el-dialog 的 custom-class),配合非 scoped 的 `<style lang="scss">`
- **金额列怎么格式化?** → `this.$formatAmount(row.xxx)`,内部调 `$formateValue.formatAmount(val, 2, true, true, ',')`
- **vxe-table 完整 API 哪查?** → https://vxetable.cn/v3.8/#/table/api

## 文档快照同步规范（必须遵守）

在 cts-ui 源码仓库中，`docs/cts-ui/` 是权威文档源；`references/docs/cts-ui/` 是随 skill 分发的可移植快照。两者必须保持一致。

1. 只要本次修改涉及以下源文档，就必须在**同一任务、同一次提交**中同步修改快照中相同相对路径的文件：
   - `docs/cts-ui/installation.md`
   - `docs/cts-ui/quickstart.md`
   - `docs/cts-ui/application-guide.md`
   - `docs/cts-ui/directives.md`
   - `docs/cts-ui/utils.md`
   - `docs/cts-ui/components/*.md`
2. 先更新 `docs/cts-ui/`，再将已确认内容以普通文件复制到 `references/docs/cts-ui/`；不得使用软链接。
3. 源文档新增、移动或删除上述范围内的文件时，必须对快照执行同样的新增、移动或删除，保持目录结构一致。
4. 更新后逐文件校验源文件与快照内容一致，并检查快照中不存在软链接、Markdown 相对链接有效、代码块闭合。
5. 若本次更新影响版本、组件清单、读取规则或已知限制，同步更新本 `SKILL.md`；在同步和校验完成前，不得宣称文档任务完成。

`README.md` 与 `changelog.md` 不属于 skill 的执行参考快照，无需复制；其余文档不得单独修改快照而不回写权威源文档。
