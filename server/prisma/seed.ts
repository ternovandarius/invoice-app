import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import { Prisma, PrismaClient } from '../src/generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const users = [
  { email: 'demo@example.com', name: 'Demo Demo', password: 'password123' },
  { email: 'john@example.com', name: 'John Doe', password: 'password123' },
  { email: 'jane@example.com', name: 'Jane Doe', password: 'password123' },
];

const vendors: [string, string][] = [
    ["Vendor1", "Vendor1 description"],
    ["Vendor2", "Vendor2 description"],
    ["Vendor3", "Vendor3 description"],
    ["Vendor4", "Vendor4 description"],
    ["Vendor5", "Vendor5 description"],
    ["Vendor6", "Vendor6 description"],
    ["Vendor7", "Vendor7 description"],
    ["Vendor8", "Vendor8 description"],
    ["Vendor9", "Vendor9 description"],
    ["Vendor10", "Vendor10 description"],
    ["Vendor11", "Vendor11 description"],
    ["Vendor12", "Vendor12 description"],
];

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32;
    return seed / 2 ** 32;
  };
}

function invoicesFor(userId: number, count: number, seed: number) {
  const rand = rng(seed);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  return Array.from(
    { length: count },
    (_, i): Prisma.InvoiceCreateManyInput => {
      const [vendorName, description] = vendors[i % vendors.length];
      const dueDate = new Date(today);
      dueDate.setUTCDate(today.getUTCDate() + Math.round(rand() * 120) - 60);

      const createdAt = new Date(dueDate);
      createdAt.setUTCDate(dueDate.getUTCDate() - 30);

      return {
        userId,
        vendorName,
        description,
        amount: new Prisma.Decimal((rand() * 4900 + 100).toFixed(2)),
        dueDate,
        createdAt,
        paid: dueDate < today ? rand() > 0.25 : rand() > 0.8,
      };
    },
  );
}

async function main() {
  await prisma.$executeRaw`TRUNCATE TABLE invoices, users RESTART IDENTITY CASCADE`;

  for (const [i, u] of users.entries()) {
    const user = await prisma.user.create({
      data: {
        email: u.email,
        name: u.name,
        password: await bcrypt.hash(u.password, 10),
      },
    });
    const invoices = invoicesFor(user.id, i === 0 ? 34 : 8, i + 1);
    await prisma.invoice.createMany({ data: invoices });
    console.log(`  ${u.email} / ${u.password}  (${invoices.length} invoices)`);
  }
}

main()
  .then(() => console.log('Seed complete'))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());