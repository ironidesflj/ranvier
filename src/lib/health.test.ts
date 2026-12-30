import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { Database } from "bun:sqlite"
import { healthResponse } from "./health"

describe("health", () => {
  test("consulta em cada chamada e preserva contagens e contrato", async () => {
    let calls = 0
    const query = async () => {
      calls++
      return [{ certifications: BigInt(1), questions: BigInt(300) }]
    }
    const get = await healthResponse(query, "GET")
    expect(get.status).toBe(200)
    expect(get.headers.get("cache-control")).toContain("no-store")
    expect(await get.json()).toEqual({ status: "ok", db: "ok", certifications: 1, questions: 300 })
    const head = await healthResponse(query, "HEAD")
    expect(head.status).toBe(200)
    expect(await head.text()).toBe("")
    expect(calls).toBe(2)
  })

  test("catálogo vazio é explícito", async () => {
    const response = await healthResponse(async () => [{ certifications: 0, questions: 0 }], "GET")
    expect(await response.json()).toEqual({ status: "empty", db: "ok", certifications: 0, questions: 0 })
  })

  test("falhas e resultados inválidos produzem 503 também em HEAD", async () => {
    const queries = [
      async () => { throw new Error("private database details") },
      async () => [],
      async () => [{ certifications: 1, questions: -1 }],
      async () => [{ certifications: 1, questions: Number.MAX_SAFE_INTEGER + 1 }],
      async () => [{ certifications: 1, questions: null }],
    ]
    for (const query of queries) {
      const get = await healthResponse(query, "GET")
      expect(get.status).toBe(503)
      expect(await get.json()).toEqual({ status: "error", db: "error" })
      const head = await healthResponse(query, "HEAD")
      expect(head.status).toBe(503)
      expect(await head.text()).toBe("")
      expect(head.headers.get("cache-control")).toContain("no-store")
    }
  })

  test("SQL da rota lê ambas as tabelas em SQLite isolado", () => {
    const route = readFileSync(new URL("../app/api/health/route.ts", import.meta.url), "utf8")
    const sql = route.match(/\$queryRaw`([^`]+)`/)?.[1]
    expect(sql).toBeTruthy()
    const db = new Database(":memory:")
    try {
      db.exec('CREATE TABLE "Certification" (id TEXT); CREATE TABLE "Question" (id TEXT);')
      db.exec(`INSERT INTO "Certification" VALUES ('c'); INSERT INTO "Question" VALUES ('q');`)
      expect(db.query(sql!).get()).toEqual({ certifications: 1, questions: 1 })
      db.exec('DROP TABLE "Question"')
      expect(() => db.query(sql!).get()).toThrow()
    } finally {
      db.close()
    }
  })

  test("schemas mantêm tabelas e providers esperados", () => {
    for (const [file, provider] of [["schema.prisma", "sqlite"], ["schema.prod.prisma", "postgresql"]]) {
      const schema = readFileSync(new URL("../../prisma/" + file, import.meta.url), "utf8")
      expect(schema).toMatch(new RegExp('provider\\s*=\\s*"' + provider + '"'))
      expect(schema).toMatch(/model\s+Certification\s*\{/)
      expect(schema).toMatch(/model\s+Question\s*\{/)
    }
  })
})
