import { readFile, readdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { extname, relative, join, sep } from 'node:path'

const root = new URL('../frontend/', import.meta.url)
const rootPath = fileURLToPath(root)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
}

export async function preview() {
  const files = new Map()
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !Object.hasOwn(types, extname(entry.name))) continue
    const path = join(entry.parentPath, entry.name)
    files.set('/' + relative(rootPath, path).split(sep).join('/'), path)
  }

  return createServer(async (req, res) => {
    const path = req.url.split('?')[0]
    res.setHeader('Cache-Control', 'no-store')
    if (path.startsWith('/api/')) {
      res.writeHead(503, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ error: 'API indisponível na prévia local' }))
    }
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
    const file = files.get(path === '/' ? '/index.html' : path)
    if (!file) return res.writeHead(404).end()
    try {
      const body = await readFile(file)
      res.writeHead(200, { 'Content-Type': types[extname(file)] }).end(body)
    } catch {
      res.writeHead(500).end()
    }
  })
}

if (import.meta.main) {
  const server = await preview()
  server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
    console.log(`FERRO • Prévia sem API em http://127.0.0.1:${server.address().port}/`)
  })
}
