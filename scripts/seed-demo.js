import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const metrics = [
  { label: "Active Accounts", value: "128", trend: "+12%" },
  { label: "Pipeline Value", value: "$420K", trend: "+8%" },
  { label: "Open Incidents", value: "3", trend: "-25%" }
];

async function main() {
  const organization = await prisma.organization.upsert({
    where: { name: "Demo Organization" },
    update: {},
    create: { name: "Demo Organization" }
  });

  const dashboard = await prisma.dashboard.upsert({
    where: {
      organizationId_title: {
        organizationId: organization.id,
        title: "Executive Dashboard"
      }
    },
    update: {},
    create: {
      title: "Executive Dashboard",
      organizationId: organization.id
    }
  });

  for (const metric of metrics) {
    await prisma.dashboardMetric.upsert({
      where: {
        dashboardId_label: {
          dashboardId: dashboard.id,
          label: metric.label
        }
      },
      update: {
        value: metric.value,
        trend: metric.trend
      },
      create: {
        ...metric,
        dashboardId: dashboard.id
      }
    });
  }

  console.log("Seeded Demo Organization dashboard data.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
