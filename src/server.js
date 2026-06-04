import "dotenv/config";
import cors from "cors";
import express from "express";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();
const port = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.type("text").send("ok");
});

app.get("/api/dashboard", async (_req, res, next) => {
  try {
    const organization = await prisma.organization.findUnique({
      where: { name: "Demo Organization" },
      include: {
        dashboards: {
          where: { title: "Executive Dashboard" },
          include: { metrics: { orderBy: { label: "asc" } } }
        }
      }
    });

    const dashboard = organization?.dashboards[0];

    if (!organization || !dashboard) {
      res.status(404).json({
        seeded: false,
        message: "Demo dashboard data has not been seeded yet."
      });
      return;
    }

    res.json({
      seeded: true,
      organization: {
        id: organization.id,
        name: organization.name
      },
      dashboard: {
        id: dashboard.id,
        title: dashboard.title,
        metrics: dashboard.metrics.map((metric) => ({
          id: metric.id,
          label: metric.label,
          value: metric.value,
          trend: metric.trend
        }))
      }
    });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    error: "Internal server error"
  });
});

const server = app.listen(port, () => {
  console.log(`Org dashboard API listening on port ${port}`);
});

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

async function shutdown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}
