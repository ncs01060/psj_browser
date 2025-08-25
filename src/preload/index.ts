import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
    contextBridge.exposeInMainWorld('electron', {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      send: (channel: string, data?: any) => ipcRenderer.send(channel, data),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      on: (channel: string, func: (...args: any[]) => void) => {
        ipcRenderer.on(channel, (_, ...args) => func(...args))
      }
    })
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}

declare global {
  interface Window {
    electron: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      send: (channel: string, data?: any) => void
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      on: (channel: string, callback: (data: any) => void) => void
    }
  }
}
