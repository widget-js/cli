import path from 'node:path'
import process from 'node:process'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import consola from 'consola'
import chalk from 'chalk'
import ora from 'ora'
import { scanWidgetPackage } from '@widget-js/utils'
import { Utils } from '../utils'
import promptChecker from '../promts/promptChecker'
import { EJSUtils } from '../utils/EJSUtils'
import { PrettierUtils } from '../utils/PrettierUtils'
import { WidgetPackageUtils } from '../utils/WidgetPackageUtils'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const spinner = ora('Loading')

export async function init() {
  await addDependencies()
  await addWidgetTs()
}

async function addWidgetTs() {
  const name = await promptChecker(
    {
      type: 'input',
      name: 'name',
      message: chalk.blue('组件包 包名 （示例 cn.widget.countdown）：'),
    },
    (answer) => {
      const name = answer.name
      if (name == null || name === '') {
        consola.log(chalk.red(`包名不能为空`))
        return false
      }
      return true
    },
  )

  const widgetPackageTs = path.join(process.cwd(), 'widget.package.ts')
  if (fs.existsSync(widgetPackageTs)) {
    spinner.info('widget.package.ts已存在，跳过')
  }
  else {
    spinner.info('创建 widget.package.ts')
    await EJSUtils.renderToFile('WidgetPackage.ejs', widgetPackageTs, 'typescript', { name })
  }

  await addVitePlugin()
  await createRouter()

  spinner.succeed('初始化完成，请运行 npm install')
}

/**
 * 增加widget-js依赖
 */
async function addDependencies() {
  const packageJson = Utils.getPackageJson()
  let dependencies = packageJson.dependencies
  const devDependencies = packageJson.devDependencies
  if (!dependencies) {
    dependencies = {}
  }
  if (!devDependencies) {
    packageJson.devDependencies = {}
  }

  await addDependency('@widget-js/core', dependencies)
  await addDependency('@widget-js/vue3', dependencies)
  await addDependency('@widget-js/vite-plugin-widget', devDependencies)

  packageJson.dependencies = dependencies
  packageJson.devDependencies = devDependencies

  fs.writeFileSync(Utils.getPackagePath(), JSON.stringify(packageJson, null, 2))
}

async function addVitePlugin() {
  spinner.info('添加 vite-plugin-widget 到 vite plugin')
  const viteConfigPath = path.join(process.cwd(), 'vite.config.ts')
  if (!fs.existsSync(viteConfigPath)) {
    spinner.warn('vite.config.ts not exists')
    return
  }
  let viteConfig = fs.readFileSync(viteConfigPath).toString()
  viteConfig = `import widget from '@widget-js/vite-plugin-widget'\n${viteConfig}`
  viteConfig = viteConfig.replace('vue()', `vue(),widget()`)
  fs.writeFileSync(viteConfigPath, await PrettierUtils.format(viteConfig, 'typescript'))
}

async function createRouter() {
  const widgetPackage = await scanWidgetPackage()
  if (widgetPackage) {
    spinner.info('创建 widget-router.ts')
    const rootDir = WidgetPackageUtils.getRootDir(widgetPackage)
    const widgetRouterPath = path.join(rootDir, 'widget-router.ts')
    const routerContent = fs.readFileSync(path.join(__dirname, '../template/widget-router.ts'), 'utf8')
    fs.writeFileSync(widgetRouterPath, routerContent)

    const vueRouterPath = path.join(process.cwd(), './src/router/index.ts')
    spinner.info('修改VueRouter配置')
    if (fs.existsSync(vueRouterPath)) {
      let vueRouterContent = fs.readFileSync(vueRouterPath, 'utf8')
      const importStr = `import WidgetRouter from "../widgets/widget-router";`
      vueRouterContent = `${importStr}\n${vueRouterContent}`
      vueRouterContent = vueRouterContent.replace('routes: [', `routes: [\n...WidgetRouter,`)
      fs.writeFileSync(vueRouterPath, await PrettierUtils.format(vueRouterContent, 'typescript'))
    }
  }
}

async function addDependency(packageName: string, dependencies: any) {
  spinner.info(`Adding dependencies ${packageName}`)
  if (dependencies[packageName]) {
    return
  }
  const remoteVersion = await Utils.getRemoteVersion(packageName)
  dependencies[packageName] = `^${remoteVersion}`
}
