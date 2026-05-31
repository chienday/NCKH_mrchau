const { PrismaClient } = require('@prisma/client');

async function main(){
  const prisma = new PrismaClient();
  try{
    console.log('Connecting and running SELECT 1...');
    const res = await prisma.$queryRaw`SELECT 1 as result`;
    console.log('Query result:', res);
  }catch(e){
    console.error('Prisma query error:', e.message || e);
    process.exitCode = 2;
  }finally{
    await prisma.$disconnect();
  }
}

main();
