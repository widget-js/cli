import type { BuiltInParserName } from 'prettier'
import { format } from 'prettier'

export class PrettierUtils {
  static async format(code: string, parser: BuiltInParserName) {
    return format(code, {
      parser,
      tabWidth: 2,
      singleQuote: true,
    })
  }
}
