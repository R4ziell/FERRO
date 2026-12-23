import { build } from 'esbuild'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { types } from './types.mjs'

export async function bundle() {
  const assets = {}
  for (const name of await readdir('frontend', { recursive: true })) {
    const mime = types[extname(name)]
    if (!mime) continue
    assets['/' + name.replaceAll('\\', '/')] = [mime, await readFile('frontend/' + name, 'base64')]
  }
  const modules = await Promise.all(['identity', 'community', 'notifications', 'index'].map(
    name => readFile('backend/worker/' + name + '.js', 'utf8')
  ))
  const contents = [
    "import * as FerroTransport from '@block65/webcrypto-web-push'",
    'const assets = ' + JSON.stringify(assets),
    ...modules,
  ].join('\n;\n')
  const result = await build({
    stdin: { contents, resolveDir: process.cwd() },
    bundle: true, format: 'esm', target: 'es2022', write: false,
  })
  return result.outputFiles[0].text
}

if (import.meta.main) {
  const code = await bundle()
  await mkdir('dist', { recursive: true })
  await writeFile('dist/worker.mjs', code)
  console.log('Worker gerado em dist/worker.mjs')
}
