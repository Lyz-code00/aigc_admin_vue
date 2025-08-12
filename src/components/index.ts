import type { App } from 'vue'
import { Icon } from './Icon'
import { FilePreview } from './FilePreview'

export const setupGlobCom = (app: App<Element>): void => {
  app.component('Icon', Icon)
  app.component('FilePreview', FilePreview)
}
