import fs from 'node:fs'
import path from 'node:path'
import * as process from 'node:process'
import { Option, program } from 'commander'

import figlet from 'figlet'
import gradient from 'gradient-string'
import { dirname } from 'dirname-filename-esm'

//
const packageJsonPath = path.join(dirname(import.meta), '../package.json')
const cliPackage = JSON.parse(fs.readFileSync(packageJsonPath).toString())
// eslint-disable-next-line no-console
console.log(gradient.pastel.multiline(figlet.textSync('widget-cli', { horizontalLayout: 'full' })))
program.version(`@widget-js/cli ${cliPackage.version}`).usage('<command> [options]')
program
  .command('create')
  .description('Create new widget')
  .action(async () => {
    const createWidget = await import('./createWidget')
    await createWidget.default()
  })

const dependenciesOption = new Option('-t, --type <type>').choices(['remote', 'local'])

program
  .command('dependencies')
  .description('Deprecated!. Set @widget-js dependencies to local(workspace:*) or remote(^1.0.0 etc)')
  .addOption(dependenciesOption)
  .action(async (options) => {
    const dependencies = await import('./dependencies/index')
    await dependencies.default(options)
  })

program
  .command('deps')
  .description('Set @widget-js dependencies to local(workspace:*) or remote(^1.0.0 etc)')
  .addOption(dependenciesOption)
  .action(async (options) => {
    const dependencies = await import('./dependencies/index')
    await dependencies.default(options)
  })

program
  .command('init')
  .description('Initialize widget-js project')
  .action(async () => {
    const init = await import('./init/init')
    await init.init()
  })

const keyOption = new Option('-k, --key <key>')
program
  .command('publish')
  .description('Publish widget package with developer key')
  .addOption(keyOption)
  .action(async (options) => {
    const publishImport = await import('./publish/index')
    await publishImport.publish(options)
  })

const typeOption = new Option('-t, --type <type>').choices(['oss']).default('oss')
program
  .command('release')
  .description('通过 OSS 发布文件，仅内部使用')
  .addOption(typeOption)
  .action(async (options) => {
    const release = await import('./release/release')
    await release.default(options)
  })

program.parse(process.argv)
