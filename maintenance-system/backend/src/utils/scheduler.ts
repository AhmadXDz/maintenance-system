import cron from 'node-cron';
import prisma from '../config/database';

/**
 * توليد رقم طلب صيانة وقائية فريد
 */
const generatePMRequestNumber = (): string => {
    const date = new Date();
    const dateString = date.toISOString().split('T')[0].replace(/-/g, '');
    const random = Math.floor(1000 + Math.random() * 9000);
    return `PM-${dateString}-${random}`;
};

/**
 * حساب موعد التشغيل التالي حسب نوع التكرار
 */
const calculateNextRun = (currentRun: Date, frequency: string): Date => {
    const nextDate = new Date(currentRun);
    switch (frequency) {
        case 'DAILY':
            nextDate.setDate(nextDate.getDate() + 1);
            break;
        case 'WEEKLY':
            nextDate.setDate(nextDate.getDate() + 7);
            break;
        case 'MONTHLY':
            nextDate.setMonth(nextDate.getMonth() + 1);
            break;
        case 'YEARLY':
            nextDate.setFullYear(nextDate.getFullYear() + 1);
            break;
    }
    return nextDate;
};

/**
 * إنشاء طلب صيانة من جدول وتحديث موعد التشغيل التالي
 */
const createRequestFromSchedule = async (schedule: any) => {
    try {
        const request = await prisma.maintenanceRequest.create({
            data: {
                requestNumber: generatePMRequestNumber(),
                title: `[صيانة وقائية] ${schedule.title}`,
                description: schedule.description || `طلب صيانة وقائية تم إنشاؤه تلقائياً من الجدول: ${schedule.title}`,
                category: schedule.category,
                // assignedTechnicianId: schedule.createdById, // Don't assign to creator (admin)
                priority: schedule.priority,
                location: schedule.location,
                department: schedule.department,
                impact: 'MINOR',
                status: 'NEW',
                requesterId: schedule.createdById,
            }
        });

        console.log(`✅ [Scheduler] Created request ${request.requestNumber} from schedule "${schedule.title}"`);

        // تحديث lastRun و nextRun
        const nextRun = calculateNextRun(schedule.nextRun, schedule.frequency);
        await prisma.maintenanceSchedule.update({
            where: { id: schedule.id },
            data: {
                lastRun: new Date(),
                nextRun: nextRun
            }
        });

    } catch (error) {
        console.error(`❌ [Scheduler] Failed to process schedule ${schedule.id}:`, error);
    }
};

/**
 * فحص الجداول النشطة وتوليد طلبات حسب الحاجة
 */
const processDueSchedules = async () => {
    try {
        const now = new Date();
        const dueSchedules = await prisma.maintenanceSchedule.findMany({
            where: {
                isActive: true,
                nextRun: { lte: now }
            }
        });

        if (dueSchedules.length === 0) return;

        console.log(`⏰ [Scheduler] Found ${dueSchedules.length} due schedule(s)`);

        for (const schedule of dueSchedules) {
            await createRequestFromSchedule(schedule);
        }
    } catch (error) {
        console.error('❌ [Scheduler] Error in processDueSchedules:', error);
    }
};

/**
 * تهيئة وتشغيل الـ Scheduler - يعمل كل ساعة
 */
export const initScheduler = () => {
    console.log('📅 [Scheduler] Maintenance scheduler initialized (runs every hour)');

    // تشغيل كل ساعة عند الدقيقة 0
    cron.schedule('0 * * * *', async () => {
        console.log('🔄 [Scheduler] Checking maintenance schedules...');
        await processDueSchedules();
    });

    // فحص فوري عند بدء الخادم
    processDueSchedules();
};
