import path from 'node:path'
import process from 'node:process'
import fs from 'node:fs'
import packageJson from 'package-json'

export const widgetPackages: { [key: string]: string } = {
  '@widget-js/core': '',
  '@widget-js/vue3': '',
  '@widget-js/cli': '',
  '@widget-js/utils': '',
  '@widget-js/vite-plugin-widget': '',
}
export default function exit(code: number = 0) {
  if (exports.exitProcess) {
    process.exit(code)
  }
  else if (code > 0) {
    throw new Error(`Process exited with code ${code}`)
  }
}

export function getPackagePath() {
  return path.join(process.cwd(), 'package.json')
}

export class Utils {
  static async getRemoteVersion(packageName: string): Promise<string> {
    const metadata = await packageJson(packageName)
    const version = metadata.version
    return version as string
  }

  static getPackagePath() {
    return path.join(process.cwd(), 'package.json')
  }

  static getPackageJson() {
    return JSON.parse(fs.readFileSync(this.getPackagePath()).toString())
  }

  static getPackageVersion() {
    return this.getPackageJson().version
  }

  /**
   * 检查包名是否合法，包名格式一般为 倒置域名与java包类似
   * 1.只能包含小写字母、数字、下划线、小数点。
   * 2.不能以小数点结尾
   * 3.不能包含连续的小数点
   * @param name
   */
  static checkPackageName(name: string): boolean {
    // 检查包名是否以小数点结尾
    if (name.endsWith('.')) {
      return false
    }

    // 检查包名是否包含无效字符
    const invalidCharacters = /[\\/:*?\"<>| ]/g
    if (name.match(invalidCharacters)) {
      return false
    }

    // 检查包名是否至少包含一个子段
    const segments = name.split('.')
    if (segments.length < 2) {
      return false
    }

    // 检查每个子段是否以字母开头
    for (const segment of segments) {
      if (!segment.match(/^[a-z]/)) {
        return false
      }

      // 检查子段是否包含连续的小数点
      if (segment.includes('.' + '.')) {
        return false
      }
    }

    return true
  }
}
