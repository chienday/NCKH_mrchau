import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Initializing Missing Driver Locations ---');
  
  // Find all drivers who are missing a record in the DriverLocation table
  const driversWithNoLocation = await prisma.driver.findMany({
    where: {
      driver_location: {
        none: {}
      }
    },
    select: {
      driver_id: true,
      first_name: true,
      last_name: true,
      start_location_latitude: true,
      start_location_longitude: true,
    }
  });

  console.log(`Found ${driversWithNoLocation.length} drivers with missing GPS location records.`);

  for (const driver of driversWithNoLocation) {
    if (driver.start_location_latitude && driver.start_location_longitude) {
      console.log(`Initializing location for ${driver.first_name} ${driver.last_name || ''} (${driver.driver_id})...`);
      
      await prisma.driverLocation.create({
        data: {
          driver_id: driver.driver_id,
          latitude: driver.start_location_latitude,
          longitude: driver.start_location_longitude,
          timestamp: new Date(),
        }
      });
      
      console.log(`✅ Success.`);
    } else {
      console.log(`⚠️ Skipping ${driver.first_name} - Missing starting coordinates.`);
    }
  }

  console.log('--- Done ---');
}

main()
  .catch((e) => {
    console.error('Error during initialization:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
