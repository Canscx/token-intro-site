# 算力 Token 贸易增量服务｜业务介绍页

纯前端单页网站，用来向客户介绍业务模式、合作版本、增值服务、合作流程与准入门槛。

- **设计规范**：[DESIGN.md](./DESIGN.md)（视觉设计风格文档，改版前先看）
- **定位与语气**：[PRODUCT.md](./PRODUCT.md)

## 运行

需要 Node.js 22.12 以上和 pnpm。

```bash
pnpm install
pnpm dev        # 本地预览，默认 http://localhost:5173
```

## 构建与部署

```bash
pnpm build          # 产出 dist/，可直接上传到任意静态服务器或对象存储
pnpm build:single   # 产出 dist-single/index.html，单个文件，可双击打开或直接发给客户
pnpm preview        # 本地预览 dist/
```

`dist/` 使用相对路径，可以放在域名根目录或任意子目录（例如 `https://token.ylrzcloud.com/intro/`）。不需要后端。整个 `dist/` 压缩上传到服务器解压即可，介绍视频也在里面（`dist/assets/intro-*.mp4`）。

`dist-single/` 是 `index.html` 加 `intro-*.mp4` 两个文件，发给客户时一起发。本地双击打开时浏览器不认下载属性，「下载视频」会在新标签页打开视频，在那里右键另存即可；部署到网站后点击即下载。

## 验证

```bash
pnpm check     # 准入门槛逐字比对 + 字体覆盖检查 + 凭据泄漏扫描
pnpm verify    # 5 个视口 × 深浅两种主题的截图与断言，截图在 .verify/
pnpm verify -- --single   # 验证单文件版
```

`pnpm verify` 需要本机装有 Chrome 或 Edge。

## 常见修改

| 想改什么 | 改哪里 | 之后 |
|---|---|---|
| 文案、费率、平台网址 | `src/content/*.ts` | `pnpm build` |
| 品牌名、联系方式、备案号 | `src/content/site.ts` 的 `brand`、`contact`、`footer.icp` | `pnpm brand`（分享图会用到品牌名） |
| 颜色、字体、圆角、间距 | `src/styles/tokens.css`，并同步 `DESIGN.md` | `pnpm verify`（含对比度检查） |
| Logo | `src/assets/brand/logo-mark.svg` | `pnpm brand` |
| 发票样张、模板文件 | 替换 `src/assets/invoice/`、`src/assets/downloads/` 下的文件 | `pnpm build` |
| 隐藏或恢复板块 | `src/content/site.ts` 的 `sections`（`false` = 不显示） | `pnpm build` |
| 介绍视频 | 替换 `src/assets/video/intro.mp4` | `pnpm build` |
| 鼠标交互动效的幅度、开关 | `src/hooks/usePointerFx.ts` 与各板块 CSS 里的 `[data-pointer-fx]` 规则 | `pnpm verify` |

新增汉字后，`pnpm check` 会提示字体子集缺字；`pnpm build` 会自动重新裁剪。

## 目录

```
src/content/      文案数据
src/components/   页面板块与基础组件
src/styles/       设计令牌与基础样式
src/hooks/        主题、入场动画、打字机、清单进度、鼠标交互
src/assets/       Logo、字体子集、发票样张、模板、介绍视频（不进仓库）
scripts/          字体裁剪、内容校验、品牌导出、验证
public/           favicon、分享图、品牌资产
```

## 说明

- `文档或文件/`（原始资料，含账号密码与公司内部文件）不进仓库，克隆后没有这个目录。`pnpm check` 在找不到它时会跳过门槛比对，只做字体覆盖检查。
- 页面上不放任何账号、密码、手机号；本地有 `文档或文件/主题.txt` 时，`pnpm check` 会扫描源码与构建产物确认没有泄漏。
- 介绍视频（`src/assets/video/intro.mp4`，约 44MB，H.264）不进仓库。文件存在时 `pnpm build` / `pnpm build:single` 会把它带进产物；不存在时构建照常成功，页面不显示视频区域。
- 字体源文件（约 17MB）不进仓库：文案新增汉字后，`pnpm build` 会自动下载源字体并重新裁剪；下载失败时沿用仓库里已有的子集。
- 字体：Noto Sans SC、Geist、Geist Mono，均为 SIL Open Font License，许可文本在 `src/assets/fonts/`。
- 视觉骨架参考 [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) 的 `coinbase`、`stripe`、`databricks` 三份设计分析，改写为中文场景，详见 `DESIGN.md`。

## 开源协议

[Apache-2.0](./LICENSE)。字体（Noto Sans SC、Geist、Geist Mono）各自采用 SIL Open Font License。
