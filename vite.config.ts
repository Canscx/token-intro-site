import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { site } from './src/content/site.ts'

const asset = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// 把 index.html 里的占位符换成 site.ts 的标题与描述；单文件版把 favicon 内联
function siteMeta(single: boolean): Plugin {
  return {
    name: 'site-meta',
    transformIndexHtml(html) {
      let out = html.replace(/%SITE_TITLE%/g, site.meta.title).replace(/%SITE_DESC%/g, site.meta.description)
      if (single) {
        const icon = encodeURIComponent(readFileSync(asset('./src/assets/brand/logo-mark.svg'), 'utf8'))
        out = out.replace('href="./favicon.svg"', `href="data:image/svg+xml,${icon}"`)
      }
      return out
    },
  }
}

// 预加载中文字体子集：让首屏文字更早用上正式字体
function fontPreload(): Plugin {
  return {
    name: 'font-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const file = Object.values(ctx.bundle ?? {}).find(
          (item) => item.type === 'asset' && item.fileName.endsWith('.woff2') && item.fileName.includes('NotoSansSC'),
        )
        if (!file) return html
        const link = `<link rel="preload" href="./${file.fileName}" as="font" type="font/woff2" crossorigin />`
        return html.replace('</head>', `  ${link}\n  </head>`)
      },
    },
  }
}

// 介绍视频不进仓库：缺文件时提醒，页面会自动隐藏视频区域
function videoNotice(): Plugin {
  return {
    name: 'video-notice',
    buildStart() {
      if (!existsSync(asset('./src/assets/video/intro.mp4'))) {
        this.warn('未找到 src/assets/video/intro.mp4，本次构建不包含介绍视频（页面会自动隐藏该区域）')
      }
    },
  }
}

// mode === 'single'：产出单个 HTML（脚本、样式、字体、图片、模板全部内联）
export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    base: './',
    plugins: [react(), siteMeta(single), videoNotice(), ...(single ? [viteSingleFile()] : [fontPreload()])],
    // xlsx / docx 默认不被当作静态资源，这里显式声明
    assetsInclude: ['**/*.xlsx', '**/*.docx'],
    resolve: {
      alias: {
        // 普通构建：资源作为文件；单文件构建：内联为 data URI
        '#assets': asset(single ? './src/assets-inline' : './src/assets'),
      },
    },
    build: {
      outDir: single ? 'dist-single' : 'dist',
      emptyOutDir: true,
      assetsInlineLimit: single ? 100_000_000 : 4096,
      cssCodeSplit: !single,
    },
  }
})
