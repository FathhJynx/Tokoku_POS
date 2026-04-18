import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Cleaning up old test data...')
  // Disable FK checks if needed (but try simple delete first)
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0')
  await prisma.$executeRawUnsafe('TRUNCATE TABLE poitem')
  await prisma.$executeRawUnsafe('TRUNCATE TABLE purchaseorder')
  await prisma.$executeRawUnsafe('TRUNCATE TABLE supplier')
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1')
  console.log('Cleanup complete.')
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect())
