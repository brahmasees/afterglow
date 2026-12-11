import type { ExportOpts } from './run'

export type ExportState = ExportOpts & {
  view: 'current' | 'full' | 'side' | 'wipe sweep'
  status: string
}

export const exportDefaults = (): ExportState => ({
  format: 'gif',
  size: 720,
  fps: 30,
  view: 'current',
  status: 'idle',
})
