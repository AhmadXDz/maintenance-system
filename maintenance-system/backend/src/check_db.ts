import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkAssignments() {
    try {
        const users = await prisma.user.findMany({
            where: { role: 'TECHNICIAN' },
        });

        console.log('\n=== TECHNICIANS ===');
        users.forEach(u => {
            console.log(`- ${u.fullName} [ID: ${u.id}]`);
        });

        const requests = await prisma.maintenanceRequest.findMany({
            include: {
                assignedTechnician: true,
                requester: true
            }
        });

        console.log('\n=== ALL REQUESTS ===');
        requests.forEach(r => {
            console.log(`Num: ${r.requestNumber} | Title: ${r.title}`);
            console.log(`Status: ${r.status} | Tech: ${r.assignedTechnician?.fullName || 'NOT ASSIGNED'} [ID: ${r.assignedTechnicianId || 'NONE'}]`);
            console.log('---');
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkAssignments();
