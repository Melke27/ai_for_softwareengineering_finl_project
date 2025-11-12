import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Disease case reports table
 * Stores reported disease cases by region and date
 */
export const diseaseCases = mysqlTable("disease_cases", {
  id: int("id").autoincrement().primaryKey(),
  region: varchar("region", { length: 100 }).notNull(),
  disease: mysqlEnum("disease", ["dengue", "malaria", "influenza"]).notNull(),
  casesReported: int("cases_reported").default(0).notNull(),
  date: timestamp("date").notNull(),
  population: int("population"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DiseaseCase = typeof diseaseCases.$inferSelect;
export type InsertDiseaseCase = typeof diseaseCases.$inferInsert;

/**
 * Weather data table
 * Stores environmental and weather data for disease correlation analysis
 */
export const weatherData = mysqlTable("weather_data", {
  id: int("id").autoincrement().primaryKey(),
  region: varchar("region", { length: 100 }).notNull(),
  date: timestamp("date").notNull(),
  temperature: int("temperature"), // Stored as integer (e.g., 25 for 25°C)
  humidity: int("humidity"), // Percentage (0-100)
  precipitation: int("precipitation"), // Millimeters
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WeatherData = typeof weatherData.$inferSelect;
export type InsertWeatherData = typeof weatherData.$inferInsert;

/**
 * Predictions table
 * Stores ML model predictions for outbreak risk
 */
export const predictions = mysqlTable("predictions", {
  id: int("id").autoincrement().primaryKey(),
  region: varchar("region", { length: 100 }).notNull(),
  disease: mysqlEnum("disease", ["dengue", "malaria", "influenza"]).notNull(),
  predictionDate: timestamp("prediction_date").notNull(),
  forecastedCases: int("forecasted_cases").notNull(),
  riskLevel: mysqlEnum("risk_level", ["low", "medium", "high", "critical"]).notNull(),
  confidence: int("confidence"), // Stored as integer 0-100 for percentage
  modelVersion: varchar("model_version", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Prediction = typeof predictions.$inferSelect;
export type InsertPrediction = typeof predictions.$inferInsert;

/**
 * Alerts table
 * Tracks generated alerts for high-risk predictions
 */
export const alerts = mysqlTable("alerts", {
  id: int("id").autoincrement().primaryKey(),
  region: varchar("region", { length: 100 }).notNull(),
  disease: mysqlEnum("disease", ["dengue", "malaria", "influenza"]).notNull(),
  riskLevel: mysqlEnum("risk_level", ["low", "medium", "high", "critical"]).notNull(),
  message: text("message").notNull(),
  acknowledged: int("acknowledged").default(0).notNull(), // Boolean stored as 0/1
  acknowledgedBy: int("acknowledged_by"), // Foreign key to users table
  acknowledgedAt: timestamp("acknowledged_at"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = typeof alerts.$inferInsert;

/**
 * Model Performance Metrics table
 * Tracks accuracy and performance of ML models
 */
export const modelMetrics = mysqlTable("model_metrics", {
  id: int("id").autoincrement().primaryKey(),
  modelVersion: varchar("model_version", { length: 50 }).notNull(),
  disease: mysqlEnum("disease", ["dengue", "malaria", "influenza"]).notNull(),
  mae: int("mae"), // Mean Absolute Error (stored as integer)
  rmse: int("rmse"), // Root Mean Squared Error
  mape: int("mape"), // Mean Absolute Percentage Error
  accuracy: int("accuracy"), // Accuracy percentage (0-100)
  trainingDate: timestamp("training_date"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ModelMetric = typeof modelMetrics.$inferSelect;
export type InsertModelMetric = typeof modelMetrics.$inferInsert;