import { prisma } from './lib/prisma';
import { Role, ReportCategory, ReportStatus } from '@prisma/client';
import { hash } from 'bcrypt';
import * as config from '../config/settings.development.json';

async function main() {
  console.log('Seeding the database');

  const password = await hash('changeme', 10);

  // Create default user accounts
  for (const account of config.defaultAccounts) {
    const role = (account.role as Role) || Role.USER;

    console.log(`  Creating user: ${account.email} with role: ${role}`);

    await prisma.user.upsert({
      where: { email: account.email },
      update: {},
      create: {
        email: account.email,
        password,
        role,
      },
    });
  }

  // Seed sample reports only when the report table is empty
  const reportCount = await prisma.maintenanceReport.count();

  if (reportCount === 0) {
    for (const report of config.defaultReports) {
      console.log(`  Adding report: ${report.title}`);

      await prisma.maintenanceReport.create({
        data: {
          title: report.title,
          description: report.description,
          location: report.location,
          category: report.category as ReportCategory,
          status: report.status as ReportStatus,
          owner: report.owner,
        },
      });
    }
  } else {
    console.log(`  Skipping sample reports: ${reportCount} already exist`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
