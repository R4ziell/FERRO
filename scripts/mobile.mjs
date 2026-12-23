import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const platform = process.argv[2]
if (!['android', 'ios'].includes(platform)) throw Error('Escolha android ou ios')
const cwd = resolve('.ferro/mobile')
const port = Number(process.env.PORT || 8787)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('PORT inválida')
const config = {
  appId: 'app.ferro.treino.dev',
  appName: 'Ferro Dev',
  webDir: 'www',
  server: { url: 'http://127.0.0.1:' + port, cleartext: true },
}
await mkdir(resolve(cwd, 'www'), { recursive: true })
await writeFile(resolve(cwd, 'www/index.html'), '<!doctype html><title>Ferro Dev</title>Inicie npm run dev.')
await writeFile(resolve(cwd, 'capacitor.config.json'), JSON.stringify(config, null, 2))
const { dependencies } = JSON.parse(await readFile('package.json', 'utf8'))
await writeFile(resolve(cwd, 'package.json'), JSON.stringify({ name: 'ferro-dev', private: true, dependencies }))
const command = existsSync(resolve(cwd, platform)) ? 'sync' : 'add'
execFileSync(process.execPath, [resolve('node_modules/@capacitor/cli/bin/capacitor'), command, platform], {
  cwd, stdio: 'inherit', env: { ...process.env, CAPACITOR_TELEMETRY_DISABLED: '1' },
})

if (platform === 'android') {
  const debug = resolve(cwd, 'android/app/src/debug')
  await mkdir(debug, { recursive: true })
  const manifest = resolve(debug, 'AndroidManifest.xml')
  if (!existsSync(manifest)) {
    await writeFile(manifest, `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:usesCleartextTraffic="true" />
</manifest>`)
  }
}
