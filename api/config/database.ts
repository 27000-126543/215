
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function initializeDatabase() {
  try {
    await prisma.$connect();
    console.log('Database connected successfully');
    
    await seedInitialData();
  } catch (error) {
    console.error('Database connection error:', error);
    throw error;
  }
}

async function seedInitialData() {
  const userCount = await prisma.user.count();
  if (userCount > 0) return;

  const hashedPassword = await bcrypt.hash('password123', 10);

  const users = [
    {
      username: 'admin',
      email: 'admin@radiation-sim.com',
      passwordHash: hashedPassword,
      role: 'admin',
      name: '系统管理员'
    },
    {
      username: 'designer1',
      email: 'designer1@radiation-sim.com',
      passwordHash: hashedPassword,
      role: 'design_engineer',
      name: '张设计'
    },
    {
      username: 'radiation1',
      email: 'radiation1@radiation-sim.com',
      passwordHash: hashedPassword,
      role: 'radiation_engineer',
      name: '李辐射'
    },
    {
      username: 'chief1',
      email: 'chief1@radiation-sim.com',
      passwordHash: hashedPassword,
      role: 'chief_engineer',
      name: '王总师'
    },
    {
      username: 'scientist1',
      email: 'scientist1@radiation-sim.com',
      passwordHash: hashedPassword,
      role: 'chief_scientist',
      name: '赵首席'
    },
    {
      username: 'fab1',
      email: 'fab1@radiation-sim.com',
      passwordHash: hashedPassword,
      role: 'fab_team',
      name: '刘流片'
    }
  ];

  for (const user of users) {
    await prisma.user.create({ data: user });
  }

  const recommendations = [
    {
      deviceType: 'CMOS-Inverter',
      radiationSource: 'heavy_ion',
      hardeningMeasures: [
        {
          id: '1',
          type: 'guard_ring',
          parameters: { width: 2.5, depth: 3.0 },
          description: '增加N型保护环'
        },
        {
          id: '2',
          type: 'layout_spacing',
          parameters: { spacing: 1.5 },
          description: '增加器件间距'
        }
      ],
      estimatedErrorRate: 0.0005,
      confidence: 0.92,
      usageCount: 15
    },
    {
      deviceType: 'SRAM-Cell',
      radiationSource: 'proton',
      hardeningMeasures: [
        {
          id: '1',
          type: 'isolation_trench',
          parameters: { depth: 5.0, width: 0.8 },
          description: '深沟槽隔离'
        },
        {
          id: '2',
          type: 'doping_adjustment',
          parameters: { concentration: 1.2e18 },
          description: '调整阱掺杂浓度'
        }
      ],
      estimatedErrorRate: 0.0008,
      confidence: 0.88,
      usageCount: 23
    }
  ];

  for (const rec of recommendations) {
    await prisma.recommendation.create({
      data: {
        ...rec,
        hardeningMeasures: JSON.stringify(rec.hardeningMeasures)
      }
    });
  }

  console.log('Initial data seeded successfully');
}

export default prisma;

