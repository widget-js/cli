import { exec } from 'node:child_process'
import ora from 'ora'
import consola from 'consola'

export function build() {
  const preloadSpinner = ora('Preload').start()
  const mainSpinner = ora('Main').start()
  // @ts-expect-error
  const build = exec('npm run build:preload').on('close', () => {
    consola.success('done')
  })
  // @ts-expect-error
  build.stdout.on('data', (data) => {
    consola.log('data', data)
  })

  // @ts-expect-error
  exec('npm run build:main', (error, stdout, stderr) => {
    if (error) {
      consola.error(`error: ${error}`)
      return
    }
    consola.log(`stdout: ${stdout}`)
    consola.log(`stderr: ${typeof stderr}`)
  })
    .on('message', () => {
      consola.log('on-message')
    })
    .on('data', () => {
      consola.log('on-data')
    })
    .on('close', () => {
      consola.log('done')
    })
}
