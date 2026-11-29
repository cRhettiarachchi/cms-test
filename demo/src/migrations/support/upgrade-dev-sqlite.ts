import { existsSync } from 'node:fs'
import { formLocaleStatements } from './form-locales'

// Development schema push bypasses migrations. Move legacy English copy first.
export async function upgradeDevSqlite(filename: string) {
  if (!existsSync(filename)) return
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(filename)
  try {
    db.exec('PRAGMA busy_timeout = 5000')
    db.exec('BEGIN IMMEDIATE')
    const table = db.prepare("SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = ?")
    if (table.get('forms') && !table.get('forms_locales')) {
      const hasExports = Boolean(table.get('exports'))
      for (const statement of formLocaleStatements) {
        // Schema push will create exports for checkouts that predate JSON import.
        if (!hasExports && statement.startsWith('ALTER TABLE "exports"')) continue
        db.exec(statement)
      }
      db.prepare('INSERT INTO payload_migrations (name, batch) SELECT ?, COALESCE(MAX(batch), 0) + 1 FROM payload_migrations')
        .run('20261129_092951_form_locales')
    }
    db.exec('COMMIT')
  } finally {
    db.close()
  }
}
