import logoSvg from '../assets/brand/logo-mark.svg?raw'

type Props = {
  size?: number
  className?: string
}

/** 品牌标记：内联 SVG，尺寸由 size 决定；装饰性元素，名称由旁边的文字承担。 */
export function BrandMark({ size = 28, className }: Props) {
  return (
    <span
      className={className}
      style={{ width: size, height: size }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: logoSvg }}
    />
  )
}
