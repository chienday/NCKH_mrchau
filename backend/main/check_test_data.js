
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const drivers = await prisma.driver.findMany({
    where: { status: 'ACTIVE' },
    select: { driver_id: true, first_name: true, start_location_latitude: true, start_location_longitude: true }
  });
  console.log('--- Active Drivers ---');
  console.log(JSON.stringify(drivers, null, 2));

  const deliveries = await prisma.delivery.findMany({
    where: {
      DeliveryQueue: { none: {} },
      OrderHistory: { none: {} }
    },
    include: { customer: true }
  });
  console.log('\n--- Unassigned Deliveries ---');
  console.log(JSON.stringify(deliveries.map(d => ({ 
    id: d.delivery_id, 
    customer: d.customer.first_name, 
    date: d.delivery_date 
  })), null, 2));
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
