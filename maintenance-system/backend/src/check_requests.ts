import prisma from './config/database';

async function main() {
    console.log('Fetching maintenance requests...');
    const requests = await prisma.maintenanceRequest.findMany({
        include: {
            requester: true
        }
    });

    if (requests.length === 0) {
        console.log('❌ No requests found.');
        return;
    }

    console.log(`✅ Found ${requests.length} requests:`);
    requests.forEach(r => {
        console.log(`- [${r.requestNumber}] ${r.title} | Status: ${r.status} | By: ${r.requester.username}`);
    });
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
