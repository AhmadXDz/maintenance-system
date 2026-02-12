import prisma from './config/database';

async function main() {
    console.log('Fetching users...');
    const users = await prisma.user.findMany();
    console.log('Found users:', users.length);
    users.forEach(u => {
        console.log(`- Username: ${u.username}, Email: ${u.email}, Role: ${u.role}, PasswordHashLength: ${u.password.length}`);
    });
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
