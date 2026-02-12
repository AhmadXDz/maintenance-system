
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function checkAdmin() {
  console.log('--- Diagnostic: Checking Admin User ---');
  const user = await prisma.user.findUnique({
    where: { username: 'admin' }
  });

  if (!user) {
    console.log('❌ User "admin" NOT found!');
    return;
  }

  console.log('✅ User found:');
  console.log(`- ID: ${user.id}`);
  console.log(`- Role: ${user.role}`);
  console.log(`- IsActive: ${user.isActive}`);
  
  const isMatch = await bcrypt.compare('admin123', user.password);
  console.log(`- Password "admin123" match: ${isMatch}`);

  if (!user.isActive) {
    console.log('⚠️  User is NOT active. Activating now...');
    await prisma.user.update({
      where: { id: user.id },
      data: { isActive: true }
    });
    console.log('✅ User activated.');
  }

  if (!isMatch) {
    console.log('⚠️  Password mismatch. Resetting to "admin123"...');
    const hashed = await bcrypt.hash('admin123', 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashed }
    });
    console.log('✅ Password reset to "admin123".');
  }
}

checkAdmin()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
