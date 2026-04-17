import 'dotenv/config';
import { prisma } from '../lib/prisma';
import { mockAccounts, products } from '../lib/mock-data';

async function main() {
  console.log('Seeding data...');
  // Seed Users
  for (const acc of mockAccounts) {
    const existing = await prisma.user.findUnique({ where: { username: acc.username } });
    if (!existing) {
      await prisma.user.create({
        data: {
          id: acc.profile.id, // Gunakan ID tetap dari mock-data agar sesi login tidak invalid setelah reset
          username: acc.username,
          email: `${acc.username}@example.com`,
          password_hash: acc.password,
          role: acc.profile.role === 'super-admin' ? 'admin' : acc.profile.role as any,
        }
      });
      console.log('Created user:', acc.username, 'with ID:', acc.profile.id);
    }
  }

  // Seed Core Category
  let category = await prisma.category.findFirst({ where: { name: 'Umum' } });
  if (!category) {
    category = await prisma.category.create({ data: { name: 'Umum' } });
    console.log('Created Category: Umum');
  }

  // Seed Products
  for (const prod of products) {
    const existing = await prisma.product.findUnique({ where: { sku: prod.sku } });
    if (!existing) {
      await prisma.product.create({
        data: {
          sku: prod.sku,
          name: prod.name,
          category_id: category.id,
          purchase_price: prod.price * 0.8, // mock purchase price
          selling_price: prod.price,
          current_stock: prod.stock,
          min_stock_threshold: 10,
        }
      });
      console.log('Created product:', prod.name);
    }
  }

  // Seed Suppliers
  const suppliers = [
    { name: 'PT. Distribusi Nasional', contact_person: 'Bapak Ahmad', phone: '081122334455' },
    { name: 'CV. Sembako Jaya', contact_person: 'Ibu Siti', phone: '081299887766' },
  ];

  for (const sup of suppliers) {
    const existing = await prisma.supplier.findFirst({ where: { name: sup.name } });
    if (!existing) {
      await prisma.supplier.create({ data: sup });
      console.log('Created supplier:', sup.name);
    }
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
