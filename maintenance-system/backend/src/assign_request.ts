import prisma from './config/database';

async function main() {
    // 1. Get the technician
    const technician = await prisma.user.findFirst({
        where: { role: 'TECHNICIAN' }
    });

    if (!technician) {
        console.log('❌ Technician not found');
        return;
    }

    console.log(`✅ Technician found: ${technician.username} (${technician.id})`);

    // 2. Get the first NEW request
    const request = await prisma.maintenanceRequest.findFirst({
        where: { status: 'NEW' }
    });

    if (!request) {
        console.log('❌ No NEW requests found to assign');
        return;
    }

    console.log(`✅ Request found: ${request.requestNumber}`);

    // 3. Assign
    const updated = await prisma.maintenanceRequest.update({
        where: { id: request.id },
        data: {
            assignedTechnicianId: technician.id,
            status: 'IN_PROGRESS' // Automatically move to in-progress for demo
        }
    });

    console.log(`🎉 Assigned request ${updated.requestNumber} to ${technician.username}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
