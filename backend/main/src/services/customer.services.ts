import { prisma } from "../db/db";

export async function getCustomerDetailsService(customer_id: string) {
  const customer = await prisma.customer.findUnique({
    where: {
      customer_id: customer_id
    }
  });
  if(!customer){
    return null;
  }
  return customer;
}

export async function sendEmailsToCustomersService(date:string){
    //here what we need is to get customers and ig make a service which sends emails to customers like kafka type thing
    const deliveries = await prisma.delivery.findMany({
        where: {
            delivery_date: date
        },
        include:{
            customer: true
        }
    });
    const customers= deliveries.map(delivery => delivery.customer);
    customers.forEach(customer => {
        //TODO->send email to customer
        console.log(`Sending email to ${customer.email}`);
    });
}

export async function getAllCustomersService() {
  const customers = await prisma.customer.findMany({
    select: {
      customer_id: true,
      first_name: true,
      last_name: true,
      email: true,
      phone_number: true,
      address: true,
      latitude: true,
      longitude: true,
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  return customers;
}

export async function createCustomerService(
  first_name: string,
  last_name: string,
  email: string,
  phone_number: string,
  address: string,
  latitude: number,
  longitude: number
) {
  try {
    const newCustomer = await prisma.customer.create({
      data: {
        first_name,
        last_name,
        email,
        phone_number,
        address,
        latitude,
        longitude
      }
    });

    return newCustomer;
  } catch (error) {
    console.error("Error creating customer:", error);
    throw new Error(`Failed to create customer: ${(error as Error).message}`);
  }
}
