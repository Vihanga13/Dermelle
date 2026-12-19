import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
  max: 5,
});

const existingPrisma = globalForPrisma.prisma;
const hasLatestModels =
  existingPrisma &&
  "customer" in existingPrisma &&
  "appointment" in existingPrisma &&
  "payment" in existingPrisma &&
  "auditLog" in existingPrisma;

export const prisma =
  (hasLatestModels ? existingPrisma : undefined) ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
