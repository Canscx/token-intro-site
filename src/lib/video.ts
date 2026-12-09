// 介绍视频不进仓库：文件在 src/assets/video/intro.mp4 时才打进构建产物；没有文件时页面不显示视频区域
// no-inline：单文件模式把 assetsInlineLimit 调到 100MB，必须显式禁止内联，否则 44MB 视频会被塞进 HTML
const modules = import.meta.glob('../assets/video/intro.mp4', { eager: true, query: '?no-inline', import: 'default' })

export const introVideoUrl: string | null = (Object.values(modules)[0] as string | undefined) ?? null
