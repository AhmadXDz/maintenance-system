import prisma from './config/database';
import { comparePassword } from './utils/password';

async function main() {
    const email = 'tech1@hospital.com';
    const password = 'Tech@123456';

    console.log(`Checking login for: ${email} with password: ${password}`);

    const user = await prisma.user.findFirst({
        where: {
            OR: [
                { username: { equals: email, mode: 'insensitive' } },
                { email: { equals: email, mode: 'insensitive' } },
            ],
        },
    });

    if (!user) {
        console.log('❌ User not found');
        return;
    }

    console.log(`✅ User found: ${user.username} (${user.email})`);
    console.log(`Stored Hash: ${user.password.substring(0, 10)}...`);

    const isValid = await comparePassword(password, user.password);

    if (isValid) {
        console.log('✅ Password Match! Login should work.');
    } else {
        console.log('❌ Password DOES NOT Match.');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
