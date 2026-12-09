/// <reference types="vite/client" />

declare module '*.xlsx' {
  const src: string
  export default src
}

declare module '*.docx' {
  const src: string
  export default src
}

declare module '*?inline' {
  const src: string
  export default src
}
