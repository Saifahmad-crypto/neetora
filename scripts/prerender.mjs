import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const distHtmlPath = path.resolve(root, 'dist', 'index.html')
const ssrEntryPath = path.resolve(root, 'dist-ssr', 'entry-server.js')

const template = fs.readFileSync(distHtmlPath, 'utf-8')
const { render } = await import(pathToFileURL(ssrEntryPath).href)
const appHtml = render()

const finalHtml = template.replace('<!--app-html-->', appHtml)
fs.writeFileSync(distHtmlPath, finalHtml, 'utf-8')
fs.rmSync(path.resolve(root, 'dist-ssr'), { recursive: true, force: true })

console.log('Pre-rendered dist/index.html with real Hero, Features, and FAQ HTML.')
