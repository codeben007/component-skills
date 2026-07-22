## CtsBadge 状态徽标

用于列表状态展示的状态徽标组件，由一个状态点 + 状态文本组成。

### 组件描述

`cts-badge` 用于列表状态展示，支持 `success` / `processing` / `danger` / `warning` / `default` 五种状态，以及自定义颜色。

### 基本用法

#### 普通引用

```vue
<cts-badge status="success" text="成功" />
<cts-badge status="danger" text="失败" />
```

#### 插槽引用

```vue
<cts-badge status="success">
  <template #text>自定义文案</template>
</cts-badge>
```

#### 在 vxe-table 单元格中（h 函数方式）

```javascript
{
  title: '状态',
  field: 'statusStr',
  showOverflow: 'tooltip',
  minWidth: '100',
  slots: {
    default: ({ row }, h) => {
      const badgeStatus = row.status === '1' ? 'success' : 'danger';
      return h('cts-badge', {
        props: {
          status: badgeStatus,
          text: row.statusStr,
          textColor: false
        }
      });
    }
  }
}
```

### Props

| 属性 | 描述 | 类型 | 默认值 | 可选值 |
| --- | --- | --- | --- | --- |
| status | 状态 | string | — | `success` / `processing` / `danger` / `warning` / `default` |
| type | 保留字段；当前渲染逻辑不会读取该值，请使用 `status` | string | — | 同 status |
| text | 文本 | string | `''` | — |
| color | 自定义状态点颜色。传预设色名（blue/green/red/...）会命中预设，传任意色值作为背景色 | string | — | 预设色名或任意 CSS 颜色值 |
| dot | 保留字段；当前版本未实现“只显示圆点”效果 | boolean | `false` | — |
| text-color | 文本颜色是否与状态色一致 | boolean | `false` | `true` / `false` |

### Slots

| name | 说明 |
| --- | --- |
| text | 自定义状态文本 |

### 预设颜色

`color` 传入以下预设色名时，会匹配对应样式类（而非作为背景色）：

`blue`、`green`、`red`、`yellow`、`pink`、`magenta`、`volcano`、`orange`、`gold`、`lime`、`cyan`、`geekblue`、`purple`

传入非预设值（如 `#1890ff`）时，会作为状态点的 `background-color`。

### 已知问题

- `cts-badge` 的 `styles` 计算属性引用了 `this.offset`（用于设置 `margin-top` / `margin-right`），但 `offset` **未在 props 中声明**，因此直接传 `:offset="[10, 10]"` 当前不会生效。如需自定义徽标位置，建议通过外层容器样式控制。
- `type` 虽有与 `status` 相同的 validator，但模板样式只读取 `status`；请始终传入 `status`。
- `dot` 已声明但未参与模板渲染，当前传入不会隐藏文本；如只需状态点，请暂时不传 `text` 且不要使用 `text` 插槽。
