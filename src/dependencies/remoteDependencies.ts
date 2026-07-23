import fs from 'node:fs'
import ora from 'ora'
import { Utils, getPackagePath, widgetPackages } from '../utils'

const spinner = ora('Connecting')

export class RemoteDependencies {
  static async start() {
    spinner.start()
    const json = Utils.getPackageJson()
    const packageNames = Object.keys(widgetPackages)
    const dependencies = json.dependencies
    const devDependencies = json.devDependencies
    const overrides = json.overrides
    const resolutions = json.resolutions
    const pnpmOverrides = json.pnpm?.overrides
    await this.upgradePackage(dependencies, packageNames)
    await this.upgradePackage(devDependencies, packageNames)
    if (overrides) {
      await this.upgradePackage(overrides, packageNames)
    }
    if (resolutions) {
      await this.upgradePackage(resolutions, packageNames)
    }
    if (pnpmOverrides) {
      await this.upgradePackage(pnpmOverrides, packageNames)
    }
    fs.writeFileSync(getPackagePath(), JSON.stringify(json, null, 2))
    spinner.succeed('Using remote versions!')
  }

  static async upgradePackage(dependencies: { [key: string]: string }, packageNames: string[]) {
    const localPackages = Object.keys(dependencies)
    for (const localPackage of localPackages) {
      if (packageNames.includes(localPackage)) {
        let packageVersion = widgetPackages[localPackage]
        if (!packageVersion) {
          spinner.start(`Fetching package version:${localPackage}`)
          packageVersion = await Utils.getRemoteVersion(localPackage)
          widgetPackages[localPackage] = packageVersion
          spinner.info(`version:${packageVersion}`)
        }
        dependencies[localPackage] = `^${packageVersion}`
      }
    }
  }
}
