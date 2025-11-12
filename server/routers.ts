import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import {
  getDiseaseCasesByRegion,
  getAllDiseaseCases,
  addDiseaseCase,
  getWeatherDataByRegion,
  addWeatherData,
  getPredictionsByRegion,
  addPrediction,
  getLatestPredictions,
  getActiveAlerts,
  getAllAlerts,
  addAlert,
  acknowledgeAlert,
  getModelMetrics,
  addModelMetrics,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  /**
   * Disease Cases Router
   */
  disease: router({
    /**
     * Get disease cases by region and date range
     */
    getCasesByRegion: publicProcedure
      .input(
        z.object({
          region: z.string(),
          startDate: z.date(),
          endDate: z.date(),
          disease: z.enum(["dengue", "malaria", "influenza"]).optional(),
        })
      )
      .query(async ({ input }) => {
        return getDiseaseCasesByRegion(
          input.region,
          input.startDate,
          input.endDate,
          input.disease
        );
      }),

    /**
     * Get all disease cases with pagination
     */
    getAllCases: publicProcedure
      .input(
        z.object({
          limit: z.number().default(1000),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        return getAllDiseaseCases(input.limit, input.offset);
      }),

    /**
     * Add a new disease case (admin only)
     */
    addCase: protectedProcedure
      .input(
        z.object({
          region: z.string(),
          disease: z.enum(["dengue", "malaria", "influenza"]),
          casesReported: z.number().int().default(0),
          date: z.date(),
          population: z.number().int().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized: Admin access required");
        }
        await addDiseaseCase(input);
        return { success: true };
      }),
  }),

  /**
   * Weather Data Router
   */
  weather: router({
    /**
     * Get weather data by region and date range
     */
    getDataByRegion: publicProcedure
      .input(
        z.object({
          region: z.string(),
          startDate: z.date(),
          endDate: z.date(),
        })
      )
      .query(async ({ input }) => {
        return getWeatherDataByRegion(input.region, input.startDate, input.endDate);
      }),

    /**
     * Add weather data (admin only)
     */
    addData: protectedProcedure
      .input(
        z.object({
          region: z.string(),
          date: z.date(),
          temperature: z.number().int().optional(),
          humidity: z.number().int().min(0).max(100).optional(),
          precipitation: z.number().int().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized: Admin access required");
        }
        await addWeatherData(input);
        return { success: true };
      }),
  }),

  /**
   * Predictions Router
   */
  prediction: router({
    /**
     * Get predictions by region and disease
     */
    getPredictions: publicProcedure
      .input(
        z.object({
          region: z.string(),
          disease: z.enum(["dengue", "malaria", "influenza"]).optional(),
          limit: z.number().default(100),
        })
      )
      .query(async ({ input }) => {
        return getPredictionsByRegion(input.region, input.disease, input.limit);
      }),

    /**
     * Get latest predictions across all regions
     */
    getLatest: publicProcedure
      .input(
        z.object({
          limit: z.number().default(50),
        })
      )
      .query(async ({ input }) => {
        return getLatestPredictions(input.limit);
      }),

    /**
     * Add a new prediction (admin/system only)
     */
    addPrediction: protectedProcedure
      .input(
        z.object({
          region: z.string(),
          disease: z.enum(["dengue", "malaria", "influenza"]),
          predictionDate: z.date(),
          forecastedCases: z.number().int(),
          riskLevel: z.enum(["low", "medium", "high", "critical"]),
          confidence: z.number().int().min(0).max(100),
          modelVersion: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized: Admin access required");
        }
        await addPrediction(input);
        return { success: true };
      }),
  }),

  /**
   * Alerts Router
   */
  alert: router({
    /**
     * Get active alerts (not acknowledged)
     */
    getActive: publicProcedure.query(async () => {
      return getActiveAlerts();
    }),

    /**
     * Get all alerts with pagination
     */
    getAll: publicProcedure
      .input(
        z.object({
          limit: z.number().default(100),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        return getAllAlerts(input.limit, input.offset);
      }),

    /**
     * Create a new alert (admin/system only)
     */
    create: protectedProcedure
      .input(
        z.object({
          region: z.string(),
          disease: z.enum(["dengue", "malaria", "influenza"]),
          riskLevel: z.enum(["low", "medium", "high", "critical"]),
          message: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized: Admin access required");
        }
        await addAlert(input);
        return { success: true };
      }),

    /**
     * Acknowledge an alert
     */
    acknowledge: protectedProcedure
      .input(
        z.object({
          alertId: z.number().int(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user?.id) {
          throw new Error("Unauthorized: User ID required");
        }
        await acknowledgeAlert(input.alertId, ctx.user.id);
        return { success: true };
      }),
  }),

  /**
   * Model Metrics Router
   */
  modelMetrics: router({
    /**
     * Get model performance metrics
     */
    getMetrics: publicProcedure
      .input(
        z.object({
          disease: z.enum(["dengue", "malaria", "influenza"]).optional(),
        })
      )
      .query(async ({ input }) => {
        return getModelMetrics(input.disease);
      }),

    /**
     * Add model metrics (admin/system only)
     */
    addMetrics: protectedProcedure
      .input(
        z.object({
          modelVersion: z.string(),
          disease: z.enum(["dengue", "malaria", "influenza"]),
          mae: z.number().int().optional(),
          rmse: z.number().int().optional(),
          mape: z.number().int().optional(),
          accuracy: z.number().int().min(0).max(100).optional(),
          trainingDate: z.date().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized: Admin access required");
        }
        await addModelMetrics(input);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
