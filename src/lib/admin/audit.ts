import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { AdminSessionPayload } from "@/lib/admin/token";

export interface AuditLogInput {
  actor?: Pick<AdminSessionPayload, "sub" | "email" | "role"> | null;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata?: Prisma.InputJsonValue;
}

export async function recordAuditLog(
  input: AuditLogInput,
  tx?: Prisma.TransactionClient
) {
  const client = tx ?? prisma;
  await client.auditLog.create({
    data: {
      actorId: input.actor?.sub ?? null,
      actorEmail: input.actor?.email ?? null,
      actorRole: input.actor?.role ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      summary: input.summary,
      metadata: input.metadata,
    },
  });
}
