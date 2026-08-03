import { PrismaClient, Role, ProductStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminEmail = 'admin@elvenboutique.com';
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Elven Admin',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });
  console.log(`Created admin user: ${admin.email}`);

  // Create categories
  const categoriesData = [
    { name: 'Roses', description: 'Classic and romantic fresh roses.' },
    { name: 'Tulips', description: 'Bright and cheerful spring tulips.' },
    { name: 'Lilies', description: 'Elegant and fragrant lilies.' },
    { name: 'Sunflowers', description: 'Golden and sunny summer sunflowers.' },
    { name: 'Orchids', description: 'Exotic and premium orchids.' },
    { name: 'Mixed Bouquets', description: 'Artfully curated combinations of seasonal flowers.' },
    { name: 'Wedding Collection', description: 'Exquisite bridal bouquets and arrangements.' },
    { name: 'Anniversary Collection', description: 'Thoughtful floral arrangements for celebrating milestones.' },
    { name: 'Sympathy Flowers', description: 'Respectful and comforting wreaths and bouquets.' },
    { name: 'Indoor Plants', description: 'Beautiful potted plants to bring life indoors.' },
  ];

  const categories: any[] = [];
  for (const cat of categoriesData) {
    const createdCat = await prisma.category.upsert({
      where: { name: cat.name },
      update: { description: cat.description },
      create: cat,
    });
    categories.push(createdCat);
  }
  console.log(`Seeded ${categories.length} categories.`);

  // Find category IDs
  const getCatId = (name: string) => categories.find((c) => c.name === name)!.id;

  // Create products (at least 10 products)
  const productsData = [
    {
      name: 'Crimson Romance Bouquet',
      description: 'A luxurious arrangement of 12 premium long-stemmed red roses, accented with fresh eucalyptus and baby’s breath. Perfect for declaring love and romance.',
      price: 2499.00,
      stock: 15,
      status: ProductStatus.ACTIVE,
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFAxVJUOB7AOkEcwOdMD1f3hzbbcU41mwUd-wTIA75LAfOpydKnQUKvKI&s=10',
      categoryId: getCatId('Roses'),
    },
    {
      name: 'Golden Morning Sunflowers',
      description: 'A radiant bouquet of 5 vibrant golden sunflowers surrounded by white solidago and fresh greens. Guaranteed to bring warmth and happiness.',
      price: 1499.00,
      stock: 20,
      status: ProductStatus.ACTIVE,
      image: 'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=600&q=80',
      categoryId: getCatId('Sunflowers'),
    },
    {
      name: 'White Majesty Lily Bunch',
      description: 'An elegant selection of fragrant oriental white lilies, beautifully arranged with dark green foliage. Ideal for expressing purity and respect.',
      price: 1899.00,
      stock: 10,
      status: ProductStatus.ACTIVE,
      image: 'https://thumbs.dreamstime.com/b/bunch-white-lilies-2072729.jpg',
      categoryId: getCatId('Lilies'),
    },
    {
      name: 'Springtime Pastel Tulips',
      description: 'A charming collection of 15 mixed pastel-colored tulips, representing fresh starts and spring newness. Simply beautiful.',
      price: 1699.00,
      stock: 18,
      status: ProductStatus.ACTIVE,
      image: 'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=600&q=80',
      categoryId: getCatId('Tulips'),
    },
    {
      name: 'Enchanted Orchid Planter',
      description: 'A stunning double-stemmed white phalaenopsis orchid in a premium ceramic pot. A long-lasting gift that radiates luxury.',
      price: 2999.00,
      stock: 8,
      status: ProductStatus.ACTIVE,
      image: 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=600&q=80',
      categoryId: getCatId('Orchids'),
    },
    {
      name: 'Elven Meadow Mixed Bouquet',
      description: 'Our signature bouquet featuring a delicate mix of ranunculus, roses, wildflowers, and sage. Captured straight from an elven forest.',
      price: 2799.00,
      stock: 12,
      status: ProductStatus.ACTIVE,
      image: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=600&q=80',
      categoryId: getCatId('Mixed Bouquets'),
    },
    {
      name: 'Elegance Bridal Bouquet',
      description: 'A bespoke wedding arrangement of white garden roses, ivory ranunculus, and dusty miller tied with silk ribbon.',
      price: 4999.00,
      stock: 5,
      status: ProductStatus.ACTIVE,
      image: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=600&q=80',
      categoryId: getCatId('Wedding Collection'),
    },
    {
      name: 'Sweet Milestone Arrangement',
      description: 'Celebrate your special anniversary with this romantic selection of pink roses, hydrangeas, and trailing ivy.',
      price: 3499.00,
      stock: 6,
      status: ProductStatus.ACTIVE,
      image: 'https://images.unsplash.com/photo-1533616688419-b7a585564566?auto=format&fit=crop&w=600&q=80',
      categoryId: getCatId('Anniversary Collection'),
    },
    {
      name: 'Peaceful Tribute Wreath',
      description: 'A gentle and classic circular sympathy wreath made of white carnations, chrysanthemums, and green palm fronds.',
      price: 3999.00,
      stock: 4,
      status: ProductStatus.ACTIVE,
      image: 'https://images.unsplash.com/photo-1546842931-886c185b4c8c?auto=format&fit=crop&w=600&q=80',
      categoryId: getCatId('Sympathy Flowers'),
    },
    {
      name: 'Velvet Foliage Monstera',
      description: 'A healthy, broad-leaved Monstera Deliciosa in a minimalist warm-white terracotta pot. Brings a natural forest feeling home.',
      price: 1999.00,
      stock: 10,
      status: ProductStatus.ACTIVE,
      image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=80',
      categoryId: getCatId('Indoor Plants'),
    },
  ];

  for (const prod of productsData) {
    const existing = await prisma.product.findFirst({ where: { name: prod.name } });
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: { image: prod.image, description: prod.description, price: prod.price },
      });
    } else {
      await prisma.product.create({
        data: prod,
      });
    }
  }
  console.log(`Seeded ${productsData.length} products.`);

  console.log('Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
