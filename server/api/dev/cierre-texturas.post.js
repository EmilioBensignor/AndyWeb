import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

export default defineEventHandler(async (event) => {
  if (!import.meta.dev) throw createError({ statusCode: 404 })
  const strips = await readBody(event)
  if (!Array.isArray(strips)) throw createError({ statusCode: 400, statusMessage: 'Formato inválido' })
  const body = JSON.stringify(strips, null, 2).replace(/"(\w+)":/g, '$1:').replace(/"/g, '\'')
  await writeFile(resolve(process.cwd(), 'app/constants/CIERRE_TEXTURAS.js'), `export const CIERRE_TEXTURAS = ${body}\n`)
  return { ok: true }
})
