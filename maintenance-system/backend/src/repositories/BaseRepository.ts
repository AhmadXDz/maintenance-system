import { PrismaClient } from "@prisma/client";

/**
 * Base Repository Pattern
 * يوفر الوصول لـ Prisma للـ Repositories المشتقة
 */
export abstract class BaseRepository {
  constructor(protected readonly prisma: PrismaClient) {}
}
