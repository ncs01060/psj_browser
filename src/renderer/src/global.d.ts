// src/renderer/global.d.ts
declare namespace JSX {
  interface IntrinsicElements {
    webview: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
      src?: string
      partition?: string
      nodeintegration?: boolean
      preload?: string
    }
  }
}
