## CtsSearchItem 搜索项

配合 [`cts-search`](./cts-search.md) 使用的搜索栏表单项，本质是 `el-col` + `el-form-item` 的组合，并支持栅格自适应（XL 屏幕 / 普通屏幕下不同列数）与按钮区偏移计算。

### 基本用法

```vue
<cts-search-item label="开始日期：" prop="startDate" :span="8">
  <el-input v-model="form.startDate" placeholder="" />
</cts-search-item>
```

### 按钮区

搜索栏最右侧的查询 / 重置按钮，用 `is-button` 标识为按钮项，并通过 `col-element-num` 告诉组件界面上显示几个搜索框，用于计算按钮项的偏移列数：

```vue
<cts-search-item :is-button="true" :col-element-num="2">
  <div class="g-flex g-flex-end">
    <el-button>重置</el-button>
    <el-button type="primary">查询</el-button>
  </div>
</cts-search-item>
```

:::warning
当 `col-element-num` 为 `1` 时，按钮区的 `g-flex-end`（右对齐）类名需要去掉。
:::

### col-element-num 取值

`col-element-num` 的取值与表单项数量、是否折叠、屏幕宽度相关。详见 [cts-search - col-element-num 值的设定](./cts-search.md#col-element-num-zhi-de-she-ding)。结论速查：

| 筛选条件数量 | a（展开） | b（平板宽屏未展开） | c（普通屏幕未展开） |
| --- | --- | --- | --- |
| 1 | 1 | 1 | 1 |
| 2-5 | 2-5 | 同 a | 同 a |
| 6/7 | 6/7 | 同 a | 5 |
| ≥8 | 8,9,10... | 7 | 5 |

- `a`：查询条件的数量（展开后按钮项前面的查询条件数量）
- `b`：未展开且屏幕宽度 > 1619，最大值 7（默认最多展示两行），小于 7 时等于查询条件数量
- `c`：未展开且屏幕宽度 ≤ 1619，展示的条件数量

其中第 6、7 个条件用 `v-if="isXLCol || collapse"` 控制，第 8 个及以后用 `v-if="collapse"` 控制。

### Props

| 名称 | 说明 | 类型 | 默认值 | 可选值 |
| --- | --- | --- | --- | --- |
| prop | 表单域 model 字段，使用 `validate` / `resetFields` 时必填 | string | — | 传入 `cts-search` 的 `model` 字段 |
| label | 标签文本 | string | — | — |
| span | 栅格占据的列数 | number | `8` | `8` / `16` / `24` |
| offset | 栅格左侧的间隔格数 | number | `0` | — |
| push | 栅格向右移动格数 | number | `0` | — |
| pull | 栅格向左移动格数 | number | `0` | — |
| rules | 表单验证规则 | object | — | — |
| error | 表单域验证错误信息，设置该值会使验证状态变为 error | string | — | — |
| show-message | 是否显示校验错误信息 | boolean | `true` | — |
| inline-message | 是否以行内形式展示校验信息 | boolean | `false` | — |
| size | 表单域下组件尺寸 | string | — | `medium` / `small` / `mini` |
| is-button | 特定放置按钮的位置标识 | boolean | `false` | `true` / `false` |
| col-element-num | 计算按钮表单域分栏偏移的列数（界面上显示几个搜索框就写几） | number | `1` | — |
| required | 保留字段；当前未传递给内部 `el-form-item`，不会产生必填标识或校验 | boolean | `false` | — |

### Slots

| name | 说明 |
| --- | --- |
| default | 表单项内容（输入框、选择器等） |

### 自适应逻辑说明

:::warning 校验方式
请通过 `rules` 配合 `cts-search` 的 `model` 进行校验。`required` prop 当前未参与内部 `el-form-item` 渲染，不能替代校验规则。
:::

`cts-search-item` 内部会监听 `window.resize`，根据 `document.documentElement.clientWidth > 1619` 切换 XL 模式：

- **非 XL**：`span` 为 6 的倍数时，实际渲染 `span / 0.75`；否则原值。一行 3 列。
- **XL**：`span` 为 8 的倍数时，实际渲染 `span * 0.75`；否则原值。一行 4 列。

:::tip 关闭自适应
通过 `cts-search` 的 `:adaptive-layout="false"` 或全局 `$CTSUI.ctsSearch.adaptiveLayout = false` 关闭后，`cts-search-item` 不再监听 resize。
:::
