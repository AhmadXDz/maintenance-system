import prisma from '../config/database';

/**
 * Script to cleanup all test data and keep only the admin account
 * Run with: npx ts-node src/scripts/cleanupDatabase.ts
 */
async function cleanupDatabase() {
    try {
        console.log('🗑️  Starting database cleanup...\n');

        // Delete in order to respect foreign key constraints
        
        // 1. Delete all maintenance schedules
        const deletedSchedules = await prisma.maintenanceSchedule.deleteMany({});
        console.log(`✅ Deleted ${deletedSchedules.count} maintenance schedules`);

        // 2. Delete all ratings
        const deletedRatings = await prisma.rating.deleteMany({});
        console.log(`✅ Deleted ${deletedRatings.count} ratings`);

        // 3. Delete all spare part usages
        const deletedUsages = await prisma.sparePartUsage.deleteMany({});
        console.log(`✅ Deleted ${deletedUsages.count} spare part usages`);

        // 4. Delete all spare parts
        const deletedParts = await prisma.sparePart.deleteMany({});
        console.log(`✅ Deleted ${deletedParts.count} spare parts`);

        // 5. Delete all comments
        const deletedComments = await prisma.comment.deleteMany({});
        console.log(`✅ Deleted ${deletedComments.count} comments`);

        // 6. Delete all notifications
        const deletedNotifications = await prisma.notification.deleteMany({});
        console.log(`✅ Deleted ${deletedNotifications.count} notifications`);

        // 7. Delete all maintenance requests
        const deletedRequests = await prisma.maintenanceRequest.deleteMany({});
        console.log(`✅ Deleted ${deletedRequests.count} maintenance requests`);

        // 8. Delete all users except admin
        const deletedUsers = await prisma.user.deleteMany({
            where: {
                role: {
                    not: 'ADMIN'
                }
            }
        });
        console.log(`✅ Deleted ${deletedUsers.count} non-admin users`);

        // Show remaining admin user
        const adminUser = await prisma.user.findFirst({
            where: { role: 'ADMIN' },
            select: {
                username: true,
                fullName: true,
                email: true
            }
        });

        console.log('\n✨ Database cleanup completed successfully!');
        console.log(`\n👤 Remaining admin account:`);
        console.log(`   Username: ${adminUser?.username}`);
        console.log(`   Name: ${adminUser?.fullName}`);
        console.log(`   Email: ${adminUser?.email}`);

    } catch (error) {
        console.error('❌ Error during database cleanup:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

cleanupDatabase()
    .then(() => {
        console.log('\n✅ Script completed successfully');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Script failed:', error);
        process.exit(1);
    });
