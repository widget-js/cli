import fs from 'node:fs'
import archiver from 'archiver'

function zipDirectory(sourceDir: string, outPath: string, ignoreDir?: string[]) {
  const archive = archiver('zip', { zlib: { level: 9 } })
  const stream = fs.createWriteStream(outPath)

  return new Promise<void>((resolve, reject) => {
    const ignore: string[] = ['node_modules/**']
    if (ignoreDir) {
      ignore.push(...ignoreDir)
    }
    archive
      .glob('**/*', { cwd: sourceDir, ignore })
      .on('error', err => reject(err))
      .pipe(stream)

    stream.on('close', () => resolve())
    archive.finalize()
  })
}

export default zipDirectory
