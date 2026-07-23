import path from 'node:path'
import { expect, it } from 'vitest'
import { minimatch } from 'minimatch'
import { globSync } from 'fast-glob'

it('minimatch', () => {
  const fileName = path.basename('C:\\Users\\rtuge\\Desktop\\github\\widgetjs\\packages\\@widget-js\\cli\\template\\Widget.ejs')
  expect(minimatch(fileName, '*.ejs')).toBeTruthy()
  expect(minimatch(fileName, '*.ts')).toBeFalsy()
})

it('glob', () => {
  const files = globSync('./**/*.ejs', { absolute: true, ignore: ['./**/node_modules/**'] })
  console.log(files)
})
