import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const drivers = await prisma.driver.findMany({ 
    take: 5,
    include: { driver_location: true }
  });
  console.log('DRIVERS_START');
  console.log(JSON.stringify(drivers, null, 2));
  console.log('DRIVERS_END');
}
main().catch(console.error).finally(() => prisma.$disconnect());
