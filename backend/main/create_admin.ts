import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@example.com';
    const password = 'password123';
    
    // Check if exists
    const existing = await prisma.admin.findUnique({ where: { email } });
    if (existing) {
        console.log('Admin already exists. Use email:', email, 'and password:', password);
        return;
    }

    const hashed_password = await bcrypt.hash(password, 10);

    const admin = await prisma.admin.create({
        data: {
            first_name: 'Super',
            last_name: 'Admin',
            email: email,
            hashed_password,
            phone_number: '1234567890',
            role: 'super_admin'
        }
    });

    console.log('Created new admin account!');
    console.log('Email:', email);
    console.log('Password:', password);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
