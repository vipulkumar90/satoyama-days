// Copies the production build into an OpenGame Studio game draft so it plays in Game Studio.
// Usage: OPENGAME_DRAFT=<path to workspace/games/<id>> npm run opengame:sync
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const draft = process.env.OPENGAME_DRAFT
if (!draft) throw new Error('Set OPENGAME_DRAFT to the draft folder, e.g. %USERPROFILE%\\.opengame\\workspace\\games\\<id>')
mkdirSync(join(draft, 'assets'), { recursive: true })
for (const f of readdirSync('dist', { withFileTypes: true })) if (f.isFile()) cpSync(join('dist', f.name), join(draft, f.name)) // index.html, favicon, ...
for (const f of readdirSync('dist/assets')) {
  let data = readFileSync(join('dist/assets', f))
  // React's error-message URLs trip Studio's "external host" check; they are never fetched.
  if (f.endsWith('.js')) data = Buffer.from(data.toString('utf8').replaceAll('https://react.dev', 'react-error:'))
  writeFileSync(join(draft, 'assets', f), data)
}
console.log(`Synced dist/ -> ${draft}`)
