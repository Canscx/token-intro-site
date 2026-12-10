import { useId } from 'react'
import logoSvg from '../assets/brand/logo-mark.svg?raw'

type Props = {
  size?: number
  className?: string
}

/** 品牌标记：内联 SVG，尺寸由 size 决定；按实例隔离渐变 ID，避免多处渲染或隐藏抽屉时互相干扰。 */
export function BrandMark({ size = 28, className }: Props) {
  const uid = useId().replace(/:/g, '')
  const markup = logoSvg.replaceAll('token-brand-', `token-brand-${uid}-`)

  return (
    <span
      className={className}
      style={{ width: size, height: size }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  )
}
