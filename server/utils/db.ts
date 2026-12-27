import postgres from 'postgres'

let sql: postgres.Sql | undefined

export function db() {
  // Os poolers do Neon e do Supabase não mantêm prepared statements entre transações.
  sql ??= postgres(useRuntimeConfig().databaseUrl, { prepare: false, idle_timeout: 20 })
  return sql
}
