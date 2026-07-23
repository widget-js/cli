import path from 'node:path'
import fs from 'node:fs'
import type { WidgetPackage } from '@widget-js/core'

export class WidgetPackageUtils {
  static getRootDir(widgetPackage: WidgetPackage) {
    const widgetRootDir = path.join(process.cwd(), widgetPackage.devOptions?.folder ?? './src/widgets')
    if (!fs.existsSync(widgetRootDir)) {
      fs.mkdirSync(widgetRootDir, { recursive: true })
    }
    return widgetRootDir
  }
}
