import fs from 'node:fs'
import path from 'node:path'
import { Buffer } from 'node:buffer'
import chalk from 'chalk'
import consola from 'consola'
import promptChecker from '../promts/promptChecker.js'
import zipDirectory from './update-zip.js'
import { OssClient } from './oss.js'

async function release(options: any) {
  const packageJSON = JSON.parse(fs.readFileSync('package.json', 'utf-8'))
  const changelogJSON = JSON.parse(fs.readFileSync('changelog.json', 'utf-8'))
  const version = packageJSON.version
  const changelog = changelogJSON[version]

  const needUpdateElectron = await promptChecker({
    type: 'confirm',
    name: 'electron',
    message: chalk.blue('用户是否需要更新Electron?'),
  })
  //
  // let needUpdateNodeModule = await promptChecker({
  //     type: "confirm",
  //     name: 'electron',
  //     message: chalk.blue("用户是否需要更新node_module?")
  // });

  const versionInfo = {
    version,
    releaseNote: changelog,
    updateElectron: needUpdateElectron,
    updateNodeModule: false,
    updateWindowsApi: false,
    downloadLink: '',
  }

  let installerPath = path.join(`./dist/widgets-${version}-setup-win-x64.exe`)
  if (!fs.existsSync(installerPath)) {
    installerPath = path.join(`./dist/electron-${version}-setup-win-x64.exe`)
  }
  if (!fs.existsSync(installerPath)) {
    installerPath = path.join(`./dist/app-${version}-setup-win-x64.exe`)
  }
  const updateZipPath = path.join(`./dist/update.zip`)

  consola.log(chalk.blue('压缩更新文件中'))
  const ossClient = new OssClient()
  await zipDirectory('./release', updateZipPath)

  consola.log(chalk.blue('上传installer.exe到OSS'))
  await ossClient.put('version/installer.exe', installerPath)

  consola.log(chalk.blue('上传update.zip到OSS'))
  await ossClient.put('version/update.zip', updateZipPath)

  consola.log(chalk.blue('更新版本信息'))
  versionInfo.downloadLink = 'https://widget-fun.oss-cn-hangzhou.aliyuncs.com/version/update.zip'
  const versionJSON = JSON.stringify(versionInfo, null, 2)
  await ossClient.put('version/version.json', Buffer.from(versionJSON))

  await Promise.all([ossClient.copy(`version/history/${version}.exe`, 'version/installer.exe'), ossClient.copy(`version/history/update-${version}.zip`, 'version/update.zip')])

  consola.log(chalk.yellow(versionJSON))
}

export default release
