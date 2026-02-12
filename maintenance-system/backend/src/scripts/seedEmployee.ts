import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedEmployee() {
    try {
        const username = 'employee';
        const password = 'employee123';
        const hashedPassword = await bcrypt.hash(password, 10);

        const upsertUser = await prisma.user.upsert({
            where: { username },
            update: {
                password: hashedPassword,
                fullName: 'موظف عام',
                role: 'EMPLOYEE',
                department: 'عام',
                isActive: true
            },
            create: {
                username,
                email: 'employee@maintenance.local',
                password: hashedPassword,
                fullName: 'موظف عام',
                role: 'EMPLOYEE',
                department: 'عام',
                isActive: true
            },
        });

        console.log(`✅ Employee user created/updated: ${upsertUser.username}`);
    } catch (error) {
        console.error('❌ Error creating employee user:', error);
    } finally {
        await prisma.$disconnect();
    }
}

seedEmployee();
