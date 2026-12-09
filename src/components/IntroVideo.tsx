import { useState } from 'react'
import { Download } from 'lucide-react'
import { video } from '../content/video'
import { introVideoUrl } from '../lib/video'
import { Section } from './Section'
import s from './IntroVideo.module.css'

const formatDuration = (seconds: number) => {
  const total = Math.round(seconds)
  return Math.floor(total / 60) + ' 分 ' + String(total % 60).padStart(2, '0') + ' 秒'
}

// 本地双击打开（file://）时浏览器不认 download 属性，会直接打开视频；放到新标签页，避免离开当前页面
const opensInNewTab = typeof window !== 'undefined' && window.location.protocol === 'file:'

export function IntroVideo() {
  const [duration, setDuration] = useState<number | null>(null)
  // 视频文件不在仓库里：没有文件时整个区域不显示
  if (!introVideoUrl) return null

  return (
    <Section id="video" tone="soft" title={video.title} sub={video.sub}>
      <div className={s.grid} data-reveal>
        <video
          className={s.player}
          src={introVideoUrl}
          controls
          playsInline
          preload="metadata"
          aria-label={video.title}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        />
        <div className={s.side}>
          <p className={s.meta}>MP4{duration === null ? '' : ' · ' + formatDuration(duration)}</p>
          <p className={s.body}>{video.body}</p>
          <a
            className="btn btn-secondary"
            href={introVideoUrl}
            download={video.filename}
            target={opensInNewTab ? '_blank' : undefined}
            rel={opensInNewTab ? 'noopener' : undefined}
          >
            <Download size={18} strokeWidth={1.75} aria-hidden="true" />
            {video.action}
          </a>
        </div>
      </div>
    </Section>
  )
}
