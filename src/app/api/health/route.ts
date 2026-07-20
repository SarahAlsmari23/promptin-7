import { apiSuccess } from "@/services/api/responses";

export const runtime = "nodejs";

export function GET() {
  return apiSuccess({
    ok: true,
    service: "promptin",
  });
}
