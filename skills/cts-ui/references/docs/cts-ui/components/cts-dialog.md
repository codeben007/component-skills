## CtsDialog 弹窗

基于 [element-ui](https://element.eleme.io/) 的 `el-dialog` 封装，内置了「确定 / 取消」按钮、流式高度与最大高度（全屏）两种特殊弹窗模式。

### 更新日志

| 日期 | 版本 | 内容 | 修订 |
| --- | --- | --- | --- |
| 2025-07-11 | 1.1.5-beta.22 | 初版 | 杨策 |
| 2025-07-21 | 1.1.5-beta.25 | 优化流式高度 | 杨策 |

### 基本用法

:::tip 真实应用案例
弹窗的应用案例（小型表单弹窗 + customDialogClass 穿透样式、props 双向同步支持 v-model、top="0px" 全屏式弹窗）见 [应用说明 - ctsDialog 弹窗应用](../application-guide.md#liu-ctsdialog-dan-chuang-ying-yong)。
:::

```vue
<template>
  <cts-dialog
    :visible.sync="baseVisible"
    title="标题"
    :close-on-click-modal="false"
    @cancel="baseVisible = false"
    @confirm="baseVisible = false">
    <div style="height: 200px;"></div>
  </cts-dialog>
</template>
```

### 自定义标题

通过 `header` 插槽自定义标题内容：

```vue
<cts-dialog :visible.sync="titleVisible" title="标题" :close-on-click-modal="false">
  <template #header>
    <div style="color: red; font-weight: bold;">自定义标题内容</div>
  </template>
</cts-dialog>
```

### 自定义 footer

通过 `footer` 插槽自定义底部按钮：

```vue
<cts-dialog :visible.sync="buttonVisible" title="自定义 footer">
  <template #footer>
    <span class="dialog-footer">
      <el-button @click="buttonVisible = false">取消</el-button>
      <el-button type="primary" @click="buttonVisible = false">自定义按钮</el-button>
    </span>
  </template>
</cts-dialog>
```

### 流式高度弹窗

设置 `custom-dialog-class="custom-flow-dialog"` 后弹窗内容高度自适应，超出最大高度（90vh）时内部自动滚动并垂直居中。

:::warning 流式高度下 `top` 需设为 `0px`
设置流式高度后，组件会自动把 `top` 置为 `0px`，无需手动设置。
:::

```vue
<cts-dialog
  :visible.sync="baseVisible"
  custom-dialog-class="custom-flow-dialog"
  title="标题"
  :close-on-click-modal="false"
  @cancel="baseVisible = false"
  @confirm="baseVisible = false">
  <div>
    <div style="height: 50px; background-color: bisque; margin-bottom: 10px;" v-for="item in list">{{ item }}</div>
  </div>
</cts-dialog>
```

### 最大高度弹窗

设置 `custom-dialog-class="custom-full-dialog"` 后弹窗高度撑满（`calc(100% - 64px)`），内部出现滚动。

```vue
<cts-dialog
  :visible.sync="baseVisible"
  custom-dialog-class="custom-full-dialog"
  title="标题"
  :close-on-click-modal="false">
  <div>
    <div style="height: 200px;" v-for="i in 6"></div>
  </div>
</cts-dialog>
```

### Props

| 名称 | 说明 | 类型 | 默认值 | 可选值 |
| --- | --- | --- | --- | --- |
| visible | 是否显示，支持 `.sync` | boolean | `false` | — |
| title | 标题 | string | `''` | — |
| width | 宽度 | string | — | — |
| top | 距离顶部，流式 / 全屏模式下自动置 0 | string | `100px` | — |
| modal | 是否显示遮罩 | boolean | `true` | — |
| modal-append-to-body | 遮罩是否插入 body | boolean | `true` | — |
| append-to-body | 弹窗是否插入 body | boolean | `false` | — |
| lock-scroll | 是否锁定滚动 | boolean | `true` | — |
| close-on-click-modal | 点击遮罩是否关闭 | boolean | `true` | — |
| close-on-press-escape | ESC 是否关闭 | boolean | `true` | — |
| show-close | 是否显示关闭按钮 | boolean | `true` | — |
| fullscreen | 是否全屏 | boolean | `false` | — |
| before-close | 关闭前回调 | Function | — | — |
| center | 是否居中 | boolean | `false` | — |
| destroy-on-close | 关闭时销毁 | boolean | `false` | — |
| custom-class | 自定义类名（el-dialog 原生） | string | `''` | — |
| custom-dialog-class | cts 扩展自定义类名，用于流式 / 全屏模式 | string | — | `custom-full-dialog` / `custom-flow-dialog` |
| show-cancel | 是否显示取消按钮 | boolean | `true` | — |
| show-confirm | 是否显示确定按钮 | boolean | `true` | — |
| cancel-text | 取消按钮文字 | string | `取消` | — |
| confirm-text | 确定按钮文字 | string | `确定` | — |
| size | footer 按钮尺寸 | string | `''` | `medium` / `small` / `mini` |

:::tip
`custom-dialog-class` 与 `custom-class` 的区别：`custom-dialog-class` 是 cts 扩展的类名，组件会自动拼上 `custom-dialog` 基础类；`custom-class` 直接透传给 `el-dialog` 的 `custom-class`。
:::

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| cancel | 点击取消按钮的回调 | — |
| confirm | 点击确认按钮的回调 | — |

此外，所有 `@xxx` 事件监听都会通过 `v-on="$listeners"` 透传给内部 `el-dialog`（如 `open` / `opened` / `close` / `closed`）。

### Slots

| name | 说明 |
| --- | --- |
| default | 弹窗内容 |
| header | 自定义标题（透传 el-dialog 的 title 插槽） |
| footer | 自定义底部，不传则渲染默认的取消 / 确定按钮 |

### 注意事项

- 其他 `el-dialog` 原生属性可参考 [element-ui dialog 文档](https://element.eleme.io/#/zh-CN/component/dialog)。
- `cancel-text` 的 prop 在源码中存在一处拼写问题（`typeof` 而非 `type`），默认值仍为 `取消`，自定义文字时如发现不生效，请检查是否传了字符串。
- `cts-dialog` 的 `install` 会在 Vue 上挂载一个 `$cts` 对象（`Vue.$cts`），目前仅作占位，未实际使用，可忽略。
