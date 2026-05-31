import { PrismaClient, VehicleType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function tomorrowDateOnlyUTC() {
  const now = new Date();
  const t = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return t;
}

async function upsertAdmin() {
  const hashedPassword = await bcrypt.hash("Admin@123", 10);
  return prisma.admin.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      first_name: "Admin",
      last_name: "User",
      email: "admin@example.com",
      hashed_password: hashedPassword,
      phone_number: "+84912345678",
      role: "super_admin",
      region: "Udupi",
    },
  });
}

async function main() {
  const deliveryDate = tomorrowDateOnlyUTC();
  const seedTag = "seed-test";

  console.log("Seeding data for delivery_date:", deliveryDate.toISOString().slice(0, 10));

  const admin = await upsertAdmin();
  console.log("Admin ready:", { email: admin.email });

  // Clean up previous seed data (idempotent-ish)
  await prisma.deliveryQueue.deleteMany({
    where: {
      driver: {
        email: { in: ["driver1@example.com", "driver2@example.com", "driver3@example.com"] },
      },
    },
  });
  await prisma.assignment.deleteMany({
    where: {
      driver: {
        email: { in: ["driver1@example.com", "driver2@example.com", "driver3@example.com"] },
      },
    },
  });
  await prisma.route.deleteMany({
    where: {
      driver: {
        email: { in: ["driver1@example.com", "driver2@example.com", "driver3@example.com"] },
      },
    },
  });
  await prisma.feedback.deleteMany({
    where: {
      comment: { contains: seedTag },
    },
  });
  await prisma.delivery.deleteMany({
    where: { dropoff_location: { startsWith: "Test Dropoff " } },
  });
  await prisma.timeSlot.deleteMany({
    where: {
      // remove any slot created for the seed date
      start_time: {
        gte: new Date(Date.UTC(deliveryDate.getUTCFullYear(), deliveryDate.getUTCMonth(), deliveryDate.getUTCDate(), 0, 0, 0)),
        lte: new Date(Date.UTC(deliveryDate.getUTCFullYear(), deliveryDate.getUTCMonth(), deliveryDate.getUTCDate(), 23, 59, 59)),
      },
    },
  });

  // Time slots
  const slotMorning = await prisma.timeSlot.create({
    data: {
      start_time: new Date(Date.UTC(deliveryDate.getUTCFullYear(), deliveryDate.getUTCMonth(), deliveryDate.getUTCDate(), 8, 0, 0)),
      end_time: new Date(Date.UTC(deliveryDate.getUTCFullYear(), deliveryDate.getUTCMonth(), deliveryDate.getUTCDate(), 10, 0, 0)),
    },
  });
  const slotMidday = await prisma.timeSlot.create({
    data: {
      start_time: new Date(Date.UTC(deliveryDate.getUTCFullYear(), deliveryDate.getUTCMonth(), deliveryDate.getUTCDate(), 11, 0, 0)),
      end_time: new Date(Date.UTC(deliveryDate.getUTCFullYear(), deliveryDate.getUTCMonth(), deliveryDate.getUTCDate(), 13, 0, 0)),
    },
  });
  const slotAfternoon = await prisma.timeSlot.create({
    data: {
      start_time: new Date(Date.UTC(deliveryDate.getUTCFullYear(), deliveryDate.getUTCMonth(), deliveryDate.getUTCDate(), 14, 0, 0)),
      end_time: new Date(Date.UTC(deliveryDate.getUTCFullYear(), deliveryDate.getUTCMonth(), deliveryDate.getUTCDate(), 16, 0, 0)),
    },
  });

  // Drivers (3)
  const driverPassword = await bcrypt.hash("Driver@123", 10);
  const drivers = await Promise.all(
    [
      { first: "Nam", last: "Nguyen", email: "driver1@example.com", phone: "+84911111111", lat: 10.7769, lng: 106.7009, vehicle: VehicleType.motorcycle },
      { first: "Linh", last: "Tran", email: "driver2@example.com", phone: "+84922222222", lat: 10.7805, lng: 106.6992, vehicle: VehicleType.sedan },
      { first: "Huy", last: "Pham", email: "driver3@example.com", phone: "+84933333333", lat: 10.7721, lng: 106.7041, vehicle: VehicleType.van },
    ].map(async (d, idx) => {
      const driver = await prisma.driver.upsert({
        where: { email: d.email },
        update: {},
        create: {
          first_name: d.first,
          last_name: d.last,
          email: d.email,
          hashed_password: driverPassword,
          phone_number: d.phone,
          start_location: "Ho Chi Minh City",
          start_location_latitude: d.lat,
          start_location_longitude: d.lng,
          vehicles: {
            create: {
              type: d.vehicle,
              company: idx === 0 ? "Honda" : idx === 1 ? "Toyota" : "Ford",
              model: idx === 0 ? "Wave" : idx === 1 ? "Vios" : "Transit",
              year: 2022,
              color: idx === 0 ? "Black" : idx === 1 ? "White" : "Blue",
              license_plate: `TEST-${idx + 1}-123.45`,
            },
          },
        },
        select: { driver_id: true, email: true },
      });

      // Driver location (unique by driver_id)
      await prisma.driverLocation.upsert({
        where: { driver_id: driver.driver_id },
        update: {
          latitude: d.lat,
          longitude: d.lng,
          timestamp: new Date(),
        },
        create: {
          driver_id: driver.driver_id,
          latitude: d.lat,
          longitude: d.lng,
          timestamp: new Date(),
        },
      });

      return driver;
    })
  );

  // Customers (5)
  const customers = await Promise.all(
    [
      { first: "An", last: "Le", email: "customer1@example.com", phone: "+84811111111", address: "District 1, HCMC", lat: 10.7757, lng: 106.7004 },
      { first: "Binh", last: "Vo", email: "customer2@example.com", phone: "+84822222222", address: "District 3, HCMC", lat: 10.7840, lng: 106.6843 },
      { first: "Chi", last: "Do", email: "customer3@example.com", phone: "+84833333333", address: "Binh Thanh, HCMC", lat: 10.8032, lng: 106.7122 },
      { first: "Dung", last: "Ho", email: "customer4@example.com", phone: "+84844444444", address: "Phu Nhuan, HCMC", lat: 10.7992, lng: 106.6770 },
      { first: "Em", last: "Ngo", email: "customer5@example.com", phone: "+84855555555", address: "Tan Binh, HCMC", lat: 10.8017, lng: 106.6522 },
    ].map((c) =>
      prisma.customer.upsert({
        where: { email: c.email },
        update: {},
        create: {
          first_name: c.first,
          last_name: c.last,
          email: c.email,
          phone_number: c.phone,
          address: c.address,
          latitude: c.lat,
          longitude: c.lng,
        },
        select: { customer_id: true, email: true },
      })
    )
  );

  // Deliveries for tomorrow (10): 5 assigned, 5 unassigned
  const slots = [slotMorning, slotMidday, slotAfternoon];
  const createdDeliveries = [];
  for (let i = 0; i < 10; i++) {
    const customer = customers[i % customers.length];
    const slot = slots[i % slots.length];
    const delivery = await prisma.delivery.create({
      data: {
        customer_id: customer.customer_id,
        weight: 1 + (i % 5) * 0.5,
        size: i % 2 === 0 ? "small" : "medium",
        delivery_instructions: i % 3 === 0 ? "Call before delivery" : null,
        time_slot_id: slot.time_slot_id,
        dropoff_location: `Test Dropoff ${i + 1} - ${customer.email}`,
        priority: i % 8,
        latitude: null,
        longitude: null,
        delivery_date: deliveryDate,
      },
      select: { delivery_id: true },
    });
    createdDeliveries.push(delivery);
  }

  // Create realistic Route + Assignment + DeliveryQueue for first 6 deliveries
  // so Routes screen (filter by route.createdAt within selected date) works.
  const routeCreatedAt = new Date(Date.UTC(deliveryDate.getUTCFullYear(), deliveryDate.getUTCMonth(), deliveryDate.getUTCDate(), 6, 0, 0));

  const assignedDeliveries = createdDeliveries.slice(0, 6);
  const grouped: Array<{ driverIdx: number; deliveries: { delivery_id: string }[] }> = [
    { driverIdx: 0, deliveries: [assignedDeliveries[0], assignedDeliveries[3]] },
    { driverIdx: 1, deliveries: [assignedDeliveries[1], assignedDeliveries[4]] },
    { driverIdx: 2, deliveries: [assignedDeliveries[2], assignedDeliveries[5]] },
  ];

  for (const group of grouped) {
    const driver = drivers[group.driverIdx];

    const routeDeliveries = group.deliveries.map((d, idx) => ({
      delivery_id: d.delivery_id,
      sequence: idx + 1,
      estimated_arrival: new Date(routeCreatedAt.getTime() + (idx + 1) * 30 * 60 * 1000).toISOString(),
      travel_time_from_previous: 0,
    }));

    // waypoints match deliveries order (lat/lng from customer)
    const deliveryRows = await prisma.delivery.findMany({
      where: { delivery_id: { in: group.deliveries.map((d) => d.delivery_id) } },
      include: { customer: true },
    });
    const deliveryMap = new Map(deliveryRows.map((d) => [d.delivery_id, d]));
    const waypoints = routeDeliveries.map((rd) => {
      const row = deliveryMap.get(rd.delivery_id)!;
      return {
        lat: row.customer.latitude,
        lng: row.customer.longitude,
        address: row.dropoff_location,
      };
    });

    const route = await prisma.route.create({
      data: {
        driver_id: driver.driver_id,
        delivery_id: routeDeliveries[0].delivery_id,
        route_details: {
          driver_id: driver.driver_id,
          driver_name: driver.email,
          deliveries: routeDeliveries,
          route_geometry: {
            waypoints,
            encoded_polyline: null,
            total_distance: 5000,
            total_duration: 45,
          },
          total_deliveries: routeDeliveries.length,
          start_time: routeCreatedAt.toISOString(),
          estimated_end_time: new Date(routeCreatedAt.getTime() + 2 * 60 * 60 * 1000).toISOString(),
        },
        createdAt: routeCreatedAt,
        updatedAt: routeCreatedAt,
      },
      select: { route_id: true },
    });

    for (const rd of routeDeliveries) {
      await prisma.assignment.create({
        data: {
          driver_id: driver.driver_id,
          delivery_id: rd.delivery_id,
          route_id: route.route_id,
          assigned_at: routeCreatedAt,
          sequence_order: rd.sequence,
          expected_arrival_time: new Date(rd.estimated_arrival),
        },
      });

      await prisma.deliveryQueue.create({
        data: {
          delivery_id: rd.delivery_id,
          driver_id: driver.driver_id,
          date: deliveryDate,
          position: rd.sequence,
          status: rd.sequence === 1 ? "in_progress" : "pending",
        },
      });
    }
  }

  // Basic feedback so ratings aren't null
  for (let i = 0; i < drivers.length; i++) {
    await prisma.feedback.create({
      data: {
        customer_id: customers[i % customers.length].customer_id,
        driver_id: drivers[i].driver_id,
        rating: 4,
        comment: `Test feedback (${seedTag})`,
      },
    });
  }

  console.log("Seed done.", {
    drivers: drivers.length,
    customers: customers.length,
    deliveries: createdDeliveries.length,
    assignedDeliveries: 6,
    unassignedDeliveries: createdDeliveries.length - 6,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
