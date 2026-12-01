import { prisma } from './lib/prisma';
import { Role, Condition, ReportCategory, ReportStatus } from '@prisma/client';
import { hash } from 'bcrypt';
import * as config from '../config/settings.development.json';

async function main() {
  console.log('Seeding the database');
  const password = await hash('changeme', 10);
  config.defaultAccounts.forEach(async (account) => {
    const role = account.role as Role || Role.USER;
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
    // console.log(`  Created user: ${user.email} with role: ${user.role}`);
  });
  for (const data of config.defaultData) {
    const condition = data.condition as Condition || Condition.good;
    console.log(`  Adding stuff: ${JSON.stringify(data)}`);
     
    await prisma.stuff.upsert({
      where: { id: config.defaultData.indexOf(data) + 1 },
      update: {},
      create: {
        name: data.name,
        quantity: data.quantity,
        owner: data.owner,
        condition,
      },
    });
  }
  // Only seed sample reports into an empty table so re-running the seed does not duplicate them.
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
