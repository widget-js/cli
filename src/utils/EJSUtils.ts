import path from 'node:path'
import fs from 'node:fs'
import type { Data } from 'ejs'
import ejs from 'ejs'
import type { BuiltInParserName } from 'prettier'
import { dirname } from 'dirname-filename-esm'
import { PrettierUtils } from './PrettierUtils'

export class EJSUtils {
  static async renderToFile(templateFile: string, outputFile: string, parser: BuiltInParserName, renderOptions: Data) {
    const defineTemplatePath = path.join(dirname(import.meta), '../template', templateFile)
    const defineTemplate = fs.readFileSync(defineTemplatePath, 'utf8')
    // Format the EJS code using Prettier
    const code = ejs.render(defineTemplate, renderOptions)
    const formattedEJSCode = await PrettierUtils.format(code, parser)
    fs.writeFileSync(outputFile, formattedEJSCode)
  }
}
