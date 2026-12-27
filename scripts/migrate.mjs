import { readdir } from 'node:fs/promises'
import postgres from 'postgres'

const directory = new URL('../database/', import.meta.url)
const sql = postgres(process.env.NUXT_DATABASE_URL, { onnotice: () => {} })

for (const file of (await readdir(directory)).filter((name) => name.endsWith('.sql')).sort()) {
  await sql.file(new URL(file, directory))
  console.log(`✓ ${file}`)
}

await sql.end()
