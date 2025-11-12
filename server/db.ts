import { and, desc, eq, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  diseaseCases,
  InsertDiseaseCase,
  weatherData,
  InsertWeatherData,
  predictions,
  InsertPrediction,
  alerts,
  InsertAlert,
  modelMetrics,
  InsertModelMetric,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

/**
 * User Management Queries
 */
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Disease Cases Queries
 */
export async function getDiseaseCasesByRegion(
  region: string,
  startDate: Date,
  endDate: Date,
  disease?: string
) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [
    eq(diseaseCases.region, region),
    gte(diseaseCases.date, startDate),
    lte(diseaseCases.date, endDate),
  ];

  if (disease) {
    conditions.push(eq(diseaseCases.disease, disease as any));
  }

  return db
    .select()
    .from(diseaseCases)
    .where(and(...conditions))
    .orderBy(diseaseCases.date);
}

export async function getAllDiseaseCases(limit: number = 1000, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(diseaseCases)
    .orderBy(desc(diseaseCases.date))
    .limit(limit)
    .offset(offset);
}

export async function addDiseaseCase(data: InsertDiseaseCase) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(diseaseCases).values(data);
}

/**
 * Weather Data Queries
 */
export async function getWeatherDataByRegion(
  region: string,
  startDate: Date,
  endDate: Date
) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(weatherData)
    .where(
      and(
        eq(weatherData.region, region),
        gte(weatherData.date, startDate),
        lte(weatherData.date, endDate)
      )
    )
    .orderBy(weatherData.date);
}

export async function addWeatherData(data: InsertWeatherData) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(weatherData).values(data);
}

/**
 * Predictions Queries
 */
export async function getPredictionsByRegion(
  region: string,
  disease?: string,
  limit: number = 100
) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(predictions.region, region)];

  if (disease) {
    conditions.push(eq(predictions.disease, disease as any));
  }

  return db
    .select()
    .from(predictions)
    .where(and(...conditions))
    .orderBy(desc(predictions.predictionDate))
    .limit(limit);
}

export async function addPrediction(data: InsertPrediction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(predictions).values(data);
}

export async function getLatestPredictions(limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(predictions)
    .orderBy(desc(predictions.createdAt))
    .limit(limit);
}

/**
 * Alerts Queries
 */
export async function getActiveAlerts() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(alerts)
    .where(eq(alerts.acknowledged, 0))
    .orderBy(desc(alerts.createdAt));
}

export async function getAllAlerts(limit: number = 100, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(alerts)
    .orderBy(desc(alerts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function addAlert(data: InsertAlert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(alerts).values(data);
}

export async function acknowledgeAlert(alertId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(alerts)
    .set({
      acknowledged: 1,
      acknowledgedBy: userId,
      acknowledgedAt: new Date(),
    })
    .where(eq(alerts.id, alertId));
}

/**
 * Model Metrics Queries
 */
export async function getModelMetrics(disease?: string) {
  const db = await getDb();
  if (!db) return [];

  const conditions = disease ? [eq(modelMetrics.disease, disease as any)] : [];

  return db
    .select()
    .from(modelMetrics)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(modelMetrics.createdAt));
}

export async function addModelMetrics(data: InsertModelMetric) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(modelMetrics).values(data);
}
