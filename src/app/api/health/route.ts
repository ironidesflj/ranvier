import { db } from "@/lib/db"
import { healthResponse } from "@/lib/health"

export const dynamic = "force-dynamic"
export const revalidate = 0

// Uma ida ao banco por requisição. GET e HEAD verificam o banco real.
const query = () => db.$queryRaw`
  SELECT
    (SELECT COUNT(*) FROM "Certification") AS certifications,
    (SELECT COUNT(*) FROM "Question") AS questions
`

export function GET() {
  return healthResponse(query, "GET")
}

export function HEAD() {
  return healthResponse(query, "HEAD")
}
