import fs from 'node:fs'
import fastGlob from 'fast-glob'
import axios from 'axios'
import consola from 'consola'
import ora from 'ora'
/**
 * 用fast-glob扫描运行目录下第一个 widget.json 文件
 * 然后用axios发送post请求到 https://widgetjs.cn/api/widget/package，把key加到请求头中，把 widget.json 文件内容作为请求体
 */
export async function publish(options: { key: string }): Promise<void> {
  if (!options.key) {
    consola.error('Please provide a developer key with -k or --key option.')
    return
  }
  const spinner = ora('Search widget.json').start()
  try {
    // Scan the current directory for the first widget.json file, ignore node_modules
    const files = await fastGlob('**/widget.json', { onlyFiles: true, ignore: ['node_modules/**'], absolute: true })
    if (files.length === 0) {
      spinner.fail('No widget.json file found.')
      return
    }

    spinner.succeed(`Widget.json found: ${files[0]}`)

    const widgetPath = files[0]
    const widgetContent = fs.readFileSync(widgetPath, 'utf-8')

    const json = JSON.parse(widgetContent)
    consola.info(`Package name:${json.name}`)
    const widgets = json.widgets
    consola.info(`Widget size:${widgets?.length ?? 0}`)

    spinner.start('Publishing widget package...')
    // Send a POST request to the specified URL with the widget content
    const response = await axios.post('https://widgetjs.cn/api/v1/widget/package', json, {
      headers: {
        'Content-Type': 'application/json',
        'Key': options.key,
      },
    })

    if (response.data) {
      if (response.data.code == 200) {
        spinner.succeed('Widget published successfully.')
      }
      else {
        spinner.fail('Failed to publish widget.')
        consola.error(response.data.msg)
      }
    }
    else {
      spinner.fail('Empty Response')
    }
  }
  catch (error) {
    spinner.fail('Failed to publish widget.')
    consola.error(error)
  }
}
