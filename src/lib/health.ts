// O mesmo SQL funciona nos schemas SQLite e PostgreSQL do Prisma.
// A consulta é fixa e não incorpora entradas da requisição.
type Counts = { certifications: number | bigint; questions: number | bigint }

function safeCount(value: unknown): number {
  if (typeof value !== "number" && typeof value !== "bigint") throw new Error("Invalid count")
  const n = Number(value)
  if (!Number.isSafeInteger(n) || n < 0) throw new Error("Invalid count")
  return n
}

export async function healthResponse(
  query: () => Promise<unknown>,
  method: "GET" | "HEAD",
): Promise<Response> {
  const headers = {
    "Cache-Control": "no-store, max-age=0",
    "Content-Type": "application/json; charset=utf-8",
  }
  let body: object
  let status = 200
  try {
    const rows = await query()
    if (!Array.isArray(rows) || rows.length !== 1 || !rows[0]) throw new Error("Invalid result")
    const row = rows[0] as Counts
    const certifications = safeCount(row.certifications)
    const questions = safeCount(row.questions)
    body = { status: certifications > 0 ? "ok" : "empty", db: "ok", certifications, questions }
  } catch {
    status = 503
    body = { status: "error", db: "error" }
  }
  return new Response(method === "HEAD" ? null : JSON.stringify(body), { status, headers })
}
