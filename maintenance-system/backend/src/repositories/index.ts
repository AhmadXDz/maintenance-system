import prisma from '../config/database';
import { RequestRepository } from './RequestRepository';
import { UserRepository } from './UserRepository';
import { NotificationRepository } from './NotificationRepository';
import { AuditRepository } from './AuditRepository';

/**
 * Repository Instances
 * تصدير Singleton Instances من كل Repository
 */
export const requestRepository = new RequestRepository(prisma);
export const userRepository = new UserRepository(prisma);
export const notificationRepository = new NotificationRepository(prisma);
export const auditRepository = new AuditRepository(prisma);

export * from './RequestRepository';
export * from './UserRepository';
export * from './NotificationRepository';
export * from './AuditRepository';
