import fs from 'node:fs'
import ora from 'ora'
import { Utils, getPackagePath, widgetPackages } from '../utils'

const spinner = ora('Connecting')

export namespace LocalDependencies {
  export async function start() {
    spinner.start()
    const json = Utils.getPackageJson()
    const packageNames = Object.keys(widgetPackages)
    const dependencies = json.dependencies
    const devDependencies = json.devDependencies
    const overrides = json.overrides
    const resolutions = json.resolutions
    const pnpmOverrides = json.pnpm?.overrides

    await setWorkspaceVersion(dependencies, packageNames)
    await setWorkspaceVersion(devDependencies, packageNames)
    if (overrides) {
      await setWorkspaceVersion(overrides, packageNames)
    }
    if (resolutions) {
      await setWorkspaceVersion(resolutions, packageNames)
    }
    if (pnpmOverrides) {
      await setWorkspaceVersion(pnpmOverrides, packageNames)
    }
    fs.writeFileSync(getPackagePath(), JSON.stringify(json, null, 2))
    spinner.succeed('Using local versions(workspace:*)!')
  }

  async function setWorkspaceVersion(dependencies: { [key: string]: string }, packageNames: string[]) {
    const localPackages = Object.keys(dependencies)
    for (const localPackage of localPackages) {
      if (packageNames.includes(localPackage)) {
        dependencies[localPackage] = `workspace:*`
      }
    }
  }

}
