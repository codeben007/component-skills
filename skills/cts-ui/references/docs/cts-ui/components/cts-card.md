## CtsCard 卡片

将信息聚合在卡片容器中展示，支持标题 / 副标题 / 描述 / 头像 / 封面 / 操作区 / 底部等区域。

### 更新日志

| 日期 | 版本 | 内容 | 修订 |
| --- | --- | --- | --- |
| 2025-07-18 | 1.1.5-beta.24 | 初版 | 杨策 |
| 2025-08-26 | 1.1.5-beta.28 | 新增 padding、size、header-class、body-class 属性 | 杨策 |

### 基本用法

:::tip 真实应用案例
卡片的应用案例（ctsSlide 内多区块 ctsCard 分组、自定义 title slot + 内嵌 CtsTable 日志）见 [应用说明 - ctsCard 信息分组应用](../application-guide.md#wu-ctscard-xin-xi-fen-zu-ying-yong)。
:::

```vue
<template>
  <div style="background-color: #f0f2f5;">
    <div style="margin: 50px;">
      <cts-card
        title="进货明细"
        :style="{ width: '400px' }"
        icon
        radious
        :bordered="false">
        内容区域
        <template #actions>
          <a href="javascript:void(0)" style="line-height: 24px">操作</a>
        </template>
        <template #footer>
          测试底部
        </template>
      </cts-card>
    </div>
  </div>
</template>
```

### Props

| 名称 | 说明 | 类型 | 默认值 | 可选值 |
| --- | --- | --- | --- | --- |
| actions | 用于判断是否显示头部操作区；当前不会直接渲染该 prop 值，建议使用 `actions` 插槽 | String / Function | — | — |
| avatar | 头像图片地址 | String / Function | — | — |
| default | 用于判断是否显示内容区；当前不会直接渲染该 prop 值，请使用默认插槽或 `content` | String / Function | — | — |
| bordered | 是否显示边框，建议在灰色背景下使用 | boolean | `true` | — |
| content | 卡片内容 | String / Function | — | — |
| cover | 封面图片地址 | String / Function | — | — |
| description | 卡片描述文案 | String / Function | — | — |
| footer | 用于判断是否显示底部；当前不会直接渲染该 prop 值，建议使用 `footer` 插槽 | String / Function | — | — |
| header | 用于判断是否渲染头部；当前模板没有渲染 `header` prop 或 `header` 插槽内容 | String / Function | — | — |
| header-bordered | 头部是否带分割线，仅在有 header 时有效 | boolean | `false` | — |
| hover-shadow | 是否在 hover 时显示阴影 | boolean | `false` | — |
| loading | 保留字段；当前未实现加载态 | boolean / Function | `false` | — |
| loading-props | 保留字段；当前未使用 | object | — | — |
| shadow | 是否显示卡片阴影 | boolean | `false` | — |
| status | 用于部分头部显示判断；当前模板未渲染状态内容 | string | `''` | — |
| subtitle | 自定义卡片副标题 | String / Function | — | — |
| theme | 卡片类型 | string | `normal` | `inner` / `normal` / `poster2` |
| title | 自定义卡片标题 | String / Function | — | — |
| radious | 是否圆角效果 | boolean | `false` | — |
| icon | 是否显示标题前的图标 | boolean | `false` | — |
| padding | 卡片 body 内部间距，单位 px | number | `16` | — |
| size | 尺寸，影响字体大小和间距 | string | `medium` | `medium` / `small` / `large` |
| header-class | 预期为卡片 header 的自定义类名；当前实现存在未定义变量问题，传入后可能报错 | string | — | — |
| body-class | 卡片 body 的自定义类名 | string | — | — |

### Slots

| name | 说明 |
| --- | --- |
| default | 卡片默认内容区 |
| content | 卡片内容区（优先于 default） |
| title | 自定义标题 |
| subtitle | 自定义副标题 |
| description | 自定义描述文案 |
| avatar | 自定义头像 |
| cover | 自定义封面 |
| actions | 卡片头部操作区 |
| footer | 卡片底部 |
| header | 当前未被模板渲染；请勿将其作为可用自定义头部能力 |
| status | 当前未被模板渲染；请勿将其作为可用状态展示能力 |

### 尺寸映射

`size` 会给卡片容器追加对应的尺寸类名：

| size | 类名 |
| --- | --- |
| `small` | `cts-card-size-s` |
| `medium` | `cts-card-size-m` |
| `large` | `cts-card-size-l` |

### 当前实现限制

- 需要展示文字或复杂内容时，优先使用各区域对应的插槽；`actions`、`footer`、`default` 等同名 prop 目前不会直接输出到页面。
- `header` / `header` 插槽、`status` / `status` 插槽、`loading`、`loading-props` 暂未形成完整的可视化能力。
- 使用 `header-class` 前请先在目标版本验证；当前源码引用了未定义变量，建议暂以外层全局样式实现定制。
