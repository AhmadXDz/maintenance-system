import { PrismaClient, RequestStatus, RequestCategory, RequestPriority, RequestImpact } from '@prisma/client';

const prisma = new PrismaClient();

async function createTestRequest() {
    try {
        const technician = await prisma.user.findFirst({ where: { role: 'TECHNICIAN' } });
        const employee = await prisma.user.findFirst({ where: { role: 'EMPLOYEE' } });

        if (!technician || !employee) {
            console.error('Technician or Employee not found. Run seed first.');
            return;
        }

        const request = await prisma.maintenanceRequest.create({
            data: {
                requestNumber: 'REQ-' + Date.now(),
                title: 'طلبات اختبار الصيانة',
                description: 'هذا طلب اختبار للتأكد من وصوله للفني',
                category: RequestCategory.ELECTRICAL,
                priority: RequestPriority.URGENT,
                impact: RequestImpact.MAJOR,
                location: 'الطابق الأرضي - قسم الطوارئ',
                status: RequestStatus.APPROVED,
                requesterId: employee.id,
                assignedTechnicianId: technician.id,
            }
        });

        console.log(`✅ Created and assigned request: ${request.requestNumber}`);
        console.log(`Assigned to: ${technician.fullName} [ID: ${technician.id}]`);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

createTestRequest();
