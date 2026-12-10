# DESIGN.md｜视觉设计风格文档

> 这份文档是本站的视觉规范。以后改网页、加板块、换配色，先看这里，再动代码。
> 所有令牌都对应 `src/styles/tokens.css` 里的 CSS 变量；改令牌文件即可全站生效。
> 风格骨架参考 [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) 的 `coinbase`（白底、单一品牌蓝、药丸按钮、浅灰与深色带状节奏）与 `stripe`（表格与金额）；深色色阶参考 `databricks`。本文件为在此基础上的中文改写，不是任何一家公司的官方设计系统。

```yaml
colors:
  # 浅色（默认）
  bg: "#ffffff"
  bg-soft: "#f6f8fa"
  bg-strong: "#eef1f5"
  line: "#dde2e9"
  line-soft: "#eaedf1"
  ink: "#0b1f3a"
  ink-2: "#46546a"
  ink-3: "#5f6a78"
  primary: "#1668dc"
  primary-hover: "#1257b8"
  primary-text: "#1668dc"
  primary-soft: "#eaf2fd"
  accent: "#0b8794"
  accent-bright: "#16b8c4"
  ok: "#0a7b4e"
  warn: "#9a6200"
  bad: "#c42b3a"
  # 两种模式共用的深蓝带
  band: "#0b1f3a"
  band-2: "#12294a"
  band-ink: "#ffffff"
  band-ink-2: "#b4c2d6"
  # 深色
  dark-bg: "#080d16"
  dark-bg-soft: "#0d1522"
  dark-bg-strong: "#16202f"
  dark-line: "#223149"
  dark-line-soft: "#1a273b"
  dark-ink: "#f2f5f9"
  dark-ink-2: "#b4bfce"
  dark-ink-3: "#8c9aac"
  dark-primary-text: "#6ea8ff"
  dark-primary-soft: "#12294a"
  dark-accent: "#3cc5d0"
  dark-ok: "#3dd68c"
  dark-warn: "#f0b429"
  dark-bad: "#ff6b78"

typography:
  font-sans: "Geist, 'Noto Sans SC', 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', 'Source Han Sans SC', system-ui, sans-serif"
  font-mono: "'Geist Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"
  display: "clamp(40px, 5.8vw, 76px) / 600 / 1.14 / 0"
  h2: "clamp(26px, 3.2vw, 40px) / 600 / 1.2 / 0"
  h3: "clamp(20px, 2vw, 26px) / 600 / 1.3 / 0"
  title: "18px / 600 / 1.4"
  body-lg: "18px / 400 / 1.7"
  body: "16px / 400 / 1.7"
  body-sm: "14px / 400 / 1.6"
  label: "13px / 600 / 1.4"
  number-xl: "clamp(36px, 4vw, 52px) / 600 / 1.1 / tabular-nums"

rounded:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  pill: 999px

spacing:
  base: 4px
  scale: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96]
  section-y: "clamp(56px, 8vw, 96px)"
  container: 1200px
  gutter: "clamp(20px, 4vw, 32px)"
  nav-height: 64px

elevation:
  hairline: "1px solid var(--line)"
  shadow: "0 4px 12px rgba(11, 31, 58, 0.06)"

motion:
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  duration: 600ms
  theme-switch: 200ms
```

## 1. 视觉主题与气质

- **一句话**：像一份排版精良的金融文件，而不是一张促销海报。
- **气质**：白底、大留白、一种蓝。信息靠位置和字重分层，不靠装饰。
- **节奏**：白 → 浅灰 → 白 → 浅灰 ……，在需要强调的地方用一次深蓝带。深蓝带在浅色和深色模式下是同一个品牌深蓝。
- **密度**：营销页的密度，不做仪表盘。信息再多也按「结论 → 说明 → 明细」排。

## 2. 配色与角色

| 角色 | CSS 变量 | 浅色 | 深色 | 用途 |
|---|---|---|---|---|
| 页面底色 | `--bg` | `#FFFFFF` | `#080D16` | |
| 次级底色 | `--bg-soft` | `#F6F8FA` | `#0D1522` | 交替板块、表头 |
| 控件底色 | `--bg-strong` | `#EEF1F5` | `#16202F` | 次按钮、图标底盘、标签 |
| 分隔线 | `--line` | `#DDE2E9` | `#223149` | |
| 细分隔线 | `--line-soft` | `#EAEDF1` | `#1A273B` | |
| 主文字 | `--ink` | `#0B1F3A` | `#F2F5F9` | 标题、重点 |
| 正文 | `--ink-2` | `#46546A` | `#B4BFCE` | |
| 次要文字 | `--ink-3` | `#5F6A78` | `#8C9AAC` | 说明、表头、页脚 |
| 品牌蓝（按钮底） | `--primary` | `#1668DC` | `#1668DC` | 主按钮、关键数字 |
| 品牌蓝（文字） | `--primary-text` | `#1668DC` | `#6EA8FF` | 链接、强调文字 |
| 蓝色浅底 | `--primary-soft` | `#EAF2FD` | `#12294A` | 高定版行底、选中态 |
| 青绿 | `--accent` | `#0B8794` | `#3CC5D0` | Logo 节点、「含 Token 业务」 |
| 深蓝带 | `--band` | `#0B1F3A` | `#0B1F3A` | 强调带、平台入口区 |
| 深蓝带上的卡 | `--band-2` | `#12294A` | `#12294A` | |
| 成功 / 警示 / 禁止 | `--ok` `--warn` `--bad` | `#0A7B4E` `#9A6200` `#C42B3A` | `#3DD68C` `#F0B429` `#FF6B78` | 只用于图标和少量文字 |

规则：
- **蓝色是唯一的动作色**。一个板块里蓝色出现不超过两处（主按钮 + 一个关键数字或链接）。
- **青绿只做点缀**，不用于按钮。
- **语义色只上图标或一行短文字**，不做整块底色。
- **深蓝带**上的文字用 `--band-ink`（白）和 `--band-ink-2`（浅蓝灰）。
- 对比度红线：正文 ≥ 4.5:1，大字（≥ 18px 或 ≥ 14px 加粗）≥ 3:1。改色后运行 `pnpm verify` 检查。

## 3. 字体与层级

- **中文**：Noto Sans SC（思源黑体，可变字重），按页面用字裁成子集后随项目打包；回退 PingFang SC、HarmonyOS Sans SC、微软雅黑。
- **西文与数字**：Geist（可变）；网址用 Geist Mono。
- **不依赖任何在线字体或 CDN**，所有字体在本地。

| 层级 | 字号 | 字重 | 行高 | 用途 |
|---|---|---|---|---|
| display | `clamp(40px, 5.8vw, 76px)` | 600 | 1.14 | 首屏 H1 |
| h2 | `clamp(26px, 3.2vw, 40px)` | 600 | 1.2 | 板块标题 |
| h3 | `clamp(20px, 2vw, 26px)` | 600 | 1.3 | 条目标题 |
| title | 18px | 600 | 1.4 | 卡片标题、列表主项 |
| body-lg | 18px | 400 | 1.7 | 首屏副标题 |
| body | 16px | 400 | 1.7 | 正文 |
| body-sm | 14px | 400 | 1.6 | 说明、明细 |
| label | 13px | 600 | 1.4 | 表头、标签、字段名 |
| number-xl | `clamp(36px, 4vw, 52px)` | 600 | 1.1 | 费率、报价 |

规则：
- **中文不用负字距**；字距保持 0。
- **标题 600、正文 400**，只这两档加 500（按钮、导航）。
- **数字**在表格和价格处开启 `font-variant-numeric: tabular-nums`，让小数点和逗号对齐。
- 正文行宽上限约 40 个汉字（`max-width: 40em`）。
- 不使用全大写正文。

**首屏**：H1 两行 → 一句说明 → 三个要点（每项前一个 `--accent-bright` 圆点，14px `--ink-3`）→ 两个按钮。H1 里的「Token」用 `--primary-text` 单色高亮，不做渐变。右侧是两张同样的白底卡片：三个版本一览（内容取自 `plans.ts`）和当月闭环。

## 4. 品牌标记（Logo）与 Favicon

**创意**：蓝色圆角方块里的白色「T」，横杠与竖杠交汇处嵌一颗青色节点。T 取自 Token；节点取自「流程清晰 · 节点明确」，寓意多方算力与模型在节点聚合，向下分销交付。

**唯一源文件**：`src/assets/brand/logo-mark.svg`（64×64，纯路径，不依赖字体）。页面、favicon、位图导出都从它生成。

**图形规格**
- 底：圆角方块，圆角 16，纯色 `#1668DC`，无渐变、无阴影。
- T：白色，线宽 9，圆头；横杠 y=21，x 16→48；竖杠 x=32，y 21→44。
- 节点：交汇处先画半径 7.6 的蓝色圆做断开，再画半径 5.2 的青色圆 `#16B8C4`。
- 白色版（蓝色底上使用）：`public/brand/logo-mark-white.svg`，方块改白，T 改蓝，节点不变。

**字标**：页面导航里只用「标记 + 算力 Token」（`--ink` 600），不带副名和分隔线；全称「算力 Token · 贸易增量服务」只出现在手机弹出菜单和页脚。对外的字标图（`public/brand/logo-lockup-*.png`）仍带副名，供 PPT、名片使用。

**文件**

| 文件 | 用途 |
|---|---|
| `src/assets/brand/logo-mark.svg` | 唯一源文件 |
| `src/components/BrandMark.tsx` | 页面内联使用（导航、页脚） |
| `public/favicon.svg` | 标签页图标 |
| `public/favicon.ico`、`public/apple-touch-icon.png` | 老浏览器、iOS 主屏图标 |
| `public/brand/logo-mark.svg`、`logo-mark-white.svg` | 单独标记，供 PPT、名片复用 |
| `public/brand/logo-lockup-light.png`、`logo-lockup-dark.png` | 标记 + 字标横排，透明底 |
| `public/og-image.png` | 链接分享卡片（1200×630） |

**使用规则**
- 四周留白不小于标记高度的 1/4。
- 最小尺寸：标记 16px，组合 24px 高。
- 不改色，不加渐变、阴影、描边，不拉伸变形。
- 蓝色底上用白色版；深蓝带上用常规版即可（方块自带底色）。
- 改了 SVG 后运行 `pnpm brand` 重新导出全部位图与 favicon。

## 5. 组件样式

**按钮**
- 主按钮：底 `--primary`，字白，圆角 pill，高 44px，内边距 0 20px，15px/600。悬停 `--primary-hover`；按下下移 1px。
- 次按钮：底 `--bg-strong`，字 `--ink`，其余同主按钮。
- 深蓝带上的按钮：白底，`--band` 色字。
- 文字链接：`--primary-text`，悬停加下划线。
- 焦点：`outline: 2px solid var(--primary-text); outline-offset: 2px`。

**标签**：pill，底 `--bg-strong`，字 `--ink-2`，12–13px/600，内边距 4px 12px。

**卡片**：底 `--bg`，1px `--line`，圆角 16px，内边距 24–32px。只有可点击的卡片在悬停时加 `--shadow`。

**图标**：lucide-react，线宽 1.5，尺寸 20px。放在 36px 的圆形底盘（`--bg-strong`）里。图标只用于业务模式、流程步骤、平台入口、下载项，不给每个标题都配图标。

**导航**：高 64px，吸顶，纯色底 `--bg`，下边框 `--line`；滚动后加 `--shadow`。品牌区只有标记和「算力 Token」，链接的可访问名保留全称。链接 14px/500 `--ink-2`；当前板块 `--ink` 并显示 2px 蓝色下划线。窄屏为弹出式菜单。

**板块标题**：左 H2、右一句说明（16px `--ink-2`，最多两行），底部 1px `--line`，下边距 40px。说明在窄屏落到标题下方。

**版本行（Token 与 API 产品介绍）**：一行一个版本，整行 1px `--line`、圆角 16px。左栏放版本名（20px/600）、产品一行、版本区别，按层级配色：普通版白底（`--bg`）、高端定制浅蓝（`--primary-soft`）、特殊定制品牌蓝（`--primary`，白字）；右栏白底，交付内容是 `--bg-strong` 的圆角条，每项前一个 `--ok` 对勾，桌面 4 列、平板 2 列、手机 1 列；后续版本用一条浅蓝（`--primary-soft`）的「上一档的全部内容」概括继承项，只列自己新增的；底部是 `--bg-soft` 的交付周期条。板块末尾的「查看交付内容详情」按钮展开三段详细说明。

**条形图（资金过夜）**：每档一行，0–100% 轨道上画出该档区间；颜色从浅到深表示加收递增；20% 处一条虚线标「赠送」。

**流程**：桌面为横向时间轴，节点为 40px 圆形底盘 + 序号 + 标题 + 说明；窄屏为左侧竖线的竖向时间轴。鼠标悬停时底盘放大 8%、变浅蓝底、图标变蓝，外圈展开一圈浅蓝光晕，序号同步变蓝；只在支持悬停的设备上生效。

**步骤条**（业务三的交付流程）：三格等宽，12px 圆角、发丝线描边，每格左侧是 22px 序号圆，格与格之间用箭头连接；窄屏改为竖排、箭头朝下。

**深蓝强调条**：圆角 16px，左侧标题与说明，右侧关键数字（数字里的强调词用 `--accent-bright`）；窄屏上下堆叠。

**清单**：每项一行，勾选框 20px，序号徽标 13px/600 `--ink-3`，文字 16px；行间 1px `--line-soft`。已勾选的行文字变 `--ink-3` 并加删除线。

**弹层**：原生 `<dialog>`，圆角 16px，遮罩 `rgba(8, 13, 22, 0.6)`。

**概念卡（Token 是什么）**：核心结论用浅蓝底（`--primary-soft`）、圆角 16px，标签用 `--primary-text`；底部链路是白底 1px `--line`，六个概念做成 `--bg-strong` 药丸、箭头相连；窄屏（< 768px）一行放不下时去掉箭头，只按顺序排列药丸；六张白底卡片 1px `--line`，卡头是图标 + 概念名，发丝线下是两列小表，表头 13px/600 `--primary-text`，类比词 18px/600 `--ink`，含义 15px `--ink-2`；图标蓝青交替。桌面 3 列、平板 2 列、手机 1 列。

**视频**：16:9 播放器，1px `--line`、圆角 16px、未加载时深蓝底；右侧是说明、时长与「下载视频」次按钮，窄屏上下堆叠。只预取元数据，不自动播放。

## 6. 布局原则

- 内容最大宽 1200px，两侧留白 `clamp(20px, 4vw, 32px)`。
- 桌面 12 栏网格，栏间距 32px；平板 6 栏；手机单栏。
- 板块上下留白 `clamp(56px, 8vw, 96px)`。
- 同一板块内，标题与内容之间 40px，条目之间 24px，字段之间 8–12px。
- 交替使用白底和浅灰底；深蓝带整幅通栏，不放进卡片。

## 7. 深度与层级

- 80% 的表面是平的：没有阴影，只有 1px 分隔线。
- 只有一档阴影：`0 4px 12px rgba(11,31,58,.06)`，用于悬停和吸顶导航。
- 深蓝带内部用 `--band-2` 的卡片和 1px 半透明白线分层。
- 层级（z-index）：吸顶导航 20 → 弹层 40。

## 8. Do / Don't

**Do**
- 一个板块只讲一件事，第一行就是结论。
- 用底色区分对比项（推荐档浅蓝底、深蓝底的业务范围）。
- 数字与门槛条目与原始材料一致。
- 新增板块先套 `<Section>`（标题 + 说明 + 发丝线），再放内容。

**Don't**
- 不用渐变文字、玻璃拟态、发光线条、装饰插画。
- 不给每个板块加小英文眉标，不加 01 / 02 / 03 式编号眉标。
- 不把卡片圆角做到 24px 以上。
- 不用红绿整块底色表达状态。
- 不放虚构的数据、客户案例、收益承诺。
- 不在页面上放账号、密码、手机号。

## 9. 响应式行为

| 名称 | 宽度 | 关键变化 |
|---|---|---|
| 桌面 | ≥ 1200px | 完整布局；导航横排 |
| 小桌面 / 平板横屏 | 900–1199px | 导航收成菜单按钮；表格保持四列但收紧 |
| 平板竖屏 | 768–899px | 对比表改为三张竖排卡片；业务模式三栏变单栏；概念卡两列 |
| 手机 | < 768px | 全单栏；流程改竖向时间轴；主按钮全宽；首屏卡片单列；概念卡单列；导航为弹出菜单 |

- 检查宽度：375 / 768 / 1024 / 1440 / 1920。任何宽度都不得出现横向滚动。
- 触摸目标不小于 44×44px。
- 版本行在窄屏改为上下两栏，交付内容 4 / 2 / 1 列；任何表格都不做横向滚动。

## 10. 动效

- 缓动 `cubic-bezier(0.22, 1, 0.36, 1)`，时长 600ms；主题切换 200ms。
- 首屏文字与卡片入场一次。
- 首屏 H1 里的「Token」进入首屏就开始逐字打出（不等标题淡入结束），每字 100ms；打完后细光标（`--primary-text`，宽 0.05em）闪两下再消失（每下 0.6 秒：亮 0.3 秒、灭 0.3 秒）。完整单词始终占位，标题宽度不跳动；只播一遍。系统开启「减少动态效果」时不打字、不出光标。
- 板块标题和内容进入视口时上浮 16px 并淡入；标题下的发丝线从左向右画出；并列的三栏依次错开 90ms。
- 「Token 是什么」的六张概念卡按列错开 90ms 入场；合作版本的三个版本行依次错开 90ms 入场。
- 条形图从左生长；流程连线从左画到右。
- 入场效果只在脚本运行后启用；进入视口后 4 秒内一定会显示；系统开启「减少动态效果」时全部关闭。

## 11. 复用指南

- **改颜色 / 字体 / 圆角 / 间距**：只改 `src/styles/tokens.css` 的 `:root` 与 `[data-theme="dark"]`，然后更新本文档第 2、3 节。
- **改文案**：只改 `src/content/*.ts`。改完运行 `pnpm fonts`（重新裁剪字体子集）和 `pnpm check`（校验门槛文字与字体覆盖）。
- **加板块**：复制一个现有板块组件，套 `<Section id tone title sub>`，数据放 `src/content/`，样式用 CSS Modules 并只用令牌变量。
- **换 Logo**：替换 `src/assets/brand/logo-mark.svg`，运行 `pnpm brand`。
- **加字体字符**：文案里出现子集之外的汉字时，`pnpm check` 会报出来；运行 `pnpm fonts` 即可补齐。
- **隐藏或恢复板块**：改 `src/content/site.ts` 的 `sections`（`false` = 不显示；组件与文案保留，导航项同步隐藏）。
- **换介绍视频**：替换 `src/assets/video/intro.mp4`（不进仓库，约 44MB，H.264）；文件不存在时页面自动隐藏视频区域。
- **改完必跑**：`pnpm build`（类型检查 + 构建）和 `pnpm verify`（多视口双主题截图与断言）。
