import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM, clearLLMSettingsCache } from "./_core/llm";
import { getDb } from "./db";
import { tuviReadings, numerologyReadings, llmSettings, tuviStars } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";

// Import services
import { generateTuviChart, getTuviAnalysisPrompt } from "./services/tuvi";
import { calculateNumerology, getNumerologyAnalysisPrompt, NUMBER_MEANINGS } from "./services/numerology";
import {
  getZodiacFromYear,
  getElementFromYear,
  getZodiacForecastPrompt,
  getAuspiciousDatesPrompt,
  calculateXongDat,
  calculateLuckyColors,
  calculateLuckyMoney,
  getXongDatPrompt,
  getLunarNewYearPrompt,
  ZODIAC_VIETNAMESE,
} from "./services/fortune";
import { calculateCompatibility, getCompatibilityAnalysisPrompt } from "./services/compatibility";

// Input schemas
const tuviInputSchema = z.object({
  fullName: z.string().min(1),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birthHour: z.string(),
  gender: z.enum(["male", "female"]),
  calendarType: z.enum(["lunar", "solar"]),
});

const numerologyInputSchema = z.object({
  fullName: z.string().min(1),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const zodiacInputSchema = z.object({
  animal: z.enum(["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"]),
  year: z.number().optional().default(2026),
});

const auspiciousDateInputSchema = z.object({
  purpose: z.enum(["wedding", "business_opening", "groundbreaking", "travel", "moving_house", "other"]),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  ownerBirthYear: z.number().optional(),
});

const xongDatInputSchema = z.object({
  ownerBirthYear: z.number().min(1900).max(2100),
});

const luckyColorInputSchema = z.object({
  birthYear: z.number().min(1900).max(2100),
});

const luckyMoneyInputSchema = z.object({
  recipientBirthYear: z.number().min(1900).max(2100),
});

const llmSettingsSchema = z.object({
  baseUrl: z.string().url(),
  model: z.string().min(1),
  apiKey: z.string().min(1),
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Tử Vi Router
  tuvi: router({
    // Generate Tử Vi chart
    generateChart: publicProcedure
      .input(tuviInputSchema)
      .mutation(async ({ input, ctx }) => {
        const chart = generateTuviChart(input);
        return { chart, input };
      }),

    // Get AI analysis for Tử Vi chart
    analyze: publicProcedure
      .input(tuviInputSchema)
      .mutation(async ({ input, ctx }) => {
        const chart = generateTuviChart(input);
        const prompt = getTuviAnalysisPrompt(chart, input);
        
        const response = await invokeLLM({
          messages: [
            { role: "system", content: "Bạn là một chuyên gia Tử Vi Đẩu Số hàng đầu Việt Nam với hơn 30 năm kinh nghiệm. Hãy phân tích lá số tử vi một cách chi tiết, chuyên sâu và dễ hiểu." },
            { role: "user", content: prompt },
          ],
        });
        
        const analysis = String(response.choices[0]?.message?.content || "");
        
        // Save to database if user is logged in
        if (ctx.user) {
          const db = await getDb();
          if (db) {
            await db.insert(tuviReadings).values({
              userId: ctx.user.id,
              fullName: input.fullName,
              birthDate: input.birthDate,
              birthHour: input.birthHour,
              gender: input.gender,
              calendarType: input.calendarType,
              chartData: chart,
              aiAnalysis: analysis,
            });
          }
        }
        
        return { chart, analysis };
      }),

    // Get user's Tử Vi history
    history: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      
      const readings = await db
        .select()
        .from(tuviReadings)
        .where(eq(tuviReadings.userId, ctx.user.id))
        .orderBy(desc(tuviReadings.createdAt))
        .limit(20);
      
      return readings;
    }),

    // Delete a Tử Vi reading
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        // Verify ownership
        const reading = await db
          .select()
          .from(tuviReadings)
          .where(eq(tuviReadings.id, input.id))
          .limit(1);
        
        if (!reading.length || reading[0].userId !== ctx.user.id) {
          throw new Error("Reading not found or unauthorized");
        }
        
        await db.delete(tuviReadings).where(eq(tuviReadings.id, input.id));
        return { success: true };
      }),
  }),

  // Numerology Router
  numerology: router({
    // Calculate numerology numbers
    calculate: publicProcedure
      .input(numerologyInputSchema)
      .mutation(async ({ input }) => {
        const result = calculateNumerology(input);
        return { result, input, meanings: NUMBER_MEANINGS };
      }),

    // Get AI analysis for numerology
    analyze: publicProcedure
      .input(numerologyInputSchema)
      .mutation(async ({ input, ctx }) => {
        const result = calculateNumerology(input);
        const prompt = getNumerologyAnalysisPrompt(result, input);
        
        const response = await invokeLLM({
          messages: [
            { role: "system", content: "Bạn là một chuyên gia Thần Số Học (Numerology) hàng đầu với kiến thức sâu rộng về hệ thống Pythagorean. Hãy phân tích chi tiết và đưa ra những lời khuyên thiết thực." },
            { role: "user", content: prompt },
          ],
        });
        
        const analysis = String(response.choices[0]?.message?.content || "");
        
        // Save to database if user is logged in
        if (ctx.user) {
          const db = await getDb();
          if (db) {
            await db.insert(numerologyReadings).values({
              userId: ctx.user.id,
              fullName: input.fullName,
              birthDate: input.birthDate,
              lifePathNumber: result.lifePathNumber,
              soulNumber: result.soulNumber,
              personalityNumber: result.personalityNumber,
              destinyNumber: result.destinyNumber,
              birthDayNumber: result.birthDayNumber,
              birthChart: result.birthChart,
              aiAnalysis: analysis,
            });
          }
        }
        
        return { result, analysis, meanings: NUMBER_MEANINGS };
      }),

    // Get user's numerology history
    history: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      
      const readings = await db
        .select()
        .from(numerologyReadings)
        .where(eq(numerologyReadings.userId, ctx.user.id))
        .orderBy(desc(numerologyReadings.createdAt))
        .limit(20);
      
      return readings;
    }),

    // Delete a numerology reading
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        // Verify ownership
        const reading = await db
          .select()
          .from(numerologyReadings)
          .where(eq(numerologyReadings.id, input.id))
          .limit(1);
        
        if (!reading.length || reading[0].userId !== ctx.user.id) {
          throw new Error("Reading not found or unauthorized");
        }
        
        await db.delete(numerologyReadings).where(eq(numerologyReadings.id, input.id));
        return { success: true };
      }),

    // Get number meanings
    meanings: publicProcedure.query(() => NUMBER_MEANINGS),
  }),

  // Zodiac Router
  zodiac: router({
    // Get zodiac from year
    fromYear: publicProcedure
      .input(z.object({ year: z.number() }))
      .query(({ input }) => {
        const animal = getZodiacFromYear(input.year);
        const element = getElementFromYear(input.year);
        return {
          animal,
          element,
          vietnameseName: ZODIAC_VIETNAMESE[animal],
        };
      }),

    // Get 2026 forecast
    forecast: publicProcedure
      .input(zodiacInputSchema)
      .mutation(async ({ input }) => {
        const prompt = getZodiacForecastPrompt(input.animal, input.year);
        
        const response = await invokeLLM({
          messages: [
            { role: "system", content: "Bạn là một chuyên gia phong thủy và tử vi hàng đầu Việt Nam. Hãy dự báo vận mệnh chi tiết và thiết thực." },
            { role: "user", content: prompt },
          ],
        });
        
        return {
          animal: input.animal,
          vietnameseName: ZODIAC_VIETNAMESE[input.animal],
          year: input.year,
          forecast: response.choices[0]?.message?.content || "",
        };
      }),

    // Get all zodiac names
    list: publicProcedure.query(() => {
      return Object.entries(ZODIAC_VIETNAMESE).map(([key, value]) => ({
        id: key,
        name: value,
      }));
    }),
  }),

  // Auspicious Dates Router
  auspicious: router({
    // Get auspicious dates
    getDates: publicProcedure
      .input(auspiciousDateInputSchema)
      .mutation(async ({ input }) => {
        const prompt = getAuspiciousDatesPrompt(input);
        
        const response = await invokeLLM({
          messages: [
            { role: "system", content: "Bạn là một chuyên gia phong thủy và lịch vạn niên. Hãy chọn ngày tốt chính xác và giải thích rõ ràng." },
            { role: "user", content: prompt },
          ],
        });
        
        return {
          purpose: input.purpose,
          dateRange: { start: input.startDate, end: input.endDate },
          result: response.choices[0]?.message?.content || "",
        };
      }),
  }),

  // Lunar New Year Tools Router
  tet: router({
    // Xông đất recommendations
    xongDat: publicProcedure
      .input(xongDatInputSchema)
      .mutation(async ({ input }) => {
        const result = calculateXongDat(input);
        const prompt = getXongDatPrompt(input, result);
        
        const response = await invokeLLM({
          messages: [
            { role: "system", content: "Bạn là một chuyên gia phong thủy. Hãy tư vấn về xông đất một cách chi tiết và dễ hiểu." },
            { role: "user", content: prompt },
          ],
        });
        
        return {
          ...result,
          ownerZodiac: ZODIAC_VIETNAMESE[getZodiacFromYear(input.ownerBirthYear)],
          ownerElement: getElementFromYear(input.ownerBirthYear),
          aiAdvice: response.choices[0]?.message?.content || "",
        };
      }),

    // Lucky colors
    luckyColors: publicProcedure
      .input(luckyColorInputSchema)
      .query(({ input }) => {
        const result = calculateLuckyColors(input);
        return {
          ...result,
          zodiac: ZODIAC_VIETNAMESE[getZodiacFromYear(input.birthYear)],
        };
      }),

    // Lucky money suggestions
    luckyMoney: publicProcedure
      .input(luckyMoneyInputSchema)
      .query(({ input }) => {
        const result = calculateLuckyMoney(input);
        return {
          ...result,
          zodiac: ZODIAC_VIETNAMESE[getZodiacFromYear(input.recipientBirthYear)],
        };
      }),

    // Combined Tết tools with AI advice
    fullAdvice: publicProcedure
      .input(z.object({ birthYear: z.number() }))
      .mutation(async ({ input }) => {
        const luckyColors = calculateLuckyColors(input);
        const luckyMoney = calculateLuckyMoney({ recipientBirthYear: input.birthYear });
        const prompt = getLunarNewYearPrompt(luckyColors, luckyMoney, input.birthYear);
        
        const response = await invokeLLM({
          messages: [
            { role: "system", content: "Bạn là một chuyên gia phong thủy. Hãy tư vấn về các công cụ Tết một cách vui vẻ và thiết thực." },
            { role: "user", content: prompt },
          ],
        });
        
        return {
          luckyColors,
          luckyMoney,
          zodiac: ZODIAC_VIETNAMESE[getZodiacFromYear(input.birthYear)],
          element: getElementFromYear(input.birthYear),
          aiAdvice: response.choices[0]?.message?.content || "",
        };
      }),
  }),

  // Admin LLM Settings Router
  admin: router({
    // Get current LLM settings (admin only)
    getLLMSettings: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }
      
      const db = await getDb();
      if (!db) return null;
      
      const settings = await db
        .select()
        .from(llmSettings)
        .where(eq(llmSettings.isActive, true))
        .limit(1);
      
      return settings[0] || null;
    }),

    // Update LLM settings (admin only)
    updateLLMSettings: protectedProcedure
      .input(llmSettingsSchema)
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        // Deactivate all existing settings
        await db.update(llmSettings).set({ isActive: false });
        
        // Insert new settings
        await db.insert(llmSettings).values({
          baseUrl: input.baseUrl,
          model: input.model,
          apiKey: input.apiKey,
          isActive: true,
        });
        
        // Clear cache so new settings take effect immediately
        clearLLMSettingsCache();
        
        return { success: true };
      }),

    // Test LLM connection (admin only)
    testLLMConnection: protectedProcedure
      .input(llmSettingsSchema)
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        
        try {
          const response = await fetch(`${input.baseUrl}/chat/completions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${input.apiKey}`,
            },
            body: JSON.stringify({
              model: input.model,
              messages: [{ role: "user", content: "Say hello" }],
              max_tokens: 10,
            }),
          });
          
          if (!response.ok) {
            const error = await response.text();
            return { success: false, error: `API Error: ${response.status} - ${error}` };
          }
          
          const data = await response.json();
          return { 
            success: true, 
            message: "Kết nối thành công!",
            response: data.choices?.[0]?.message?.content || "OK"
          };
        } catch (error) {
          return { 
            success: false, 
            error: error instanceof Error ? error.message : "Kết nối thất bại" 
          };
        }
      }),

    // Delete LLM settings (reset to default)
    deleteLLMSettings: protectedProcedure
      .mutation(async ({ ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        // Deactivate all settings
        await db.update(llmSettings).set({ isActive: false });
        
        // Clear cache so default settings take effect immediately
        clearLLMSettingsCache();
        
        return { success: true };
      }),
  }),

  // Stars Router
  stars: router({
    getAll: publicProcedure
      .query(async () => {
        const db = await getDb();
        if (!db) return [];
        return await db.select().from(tuviStars);
      }),

    getByName: publicProcedure
      .input(z.object({ name: z.string() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return null;
        const result = await db
          .select()
          .from(tuviStars)
          .where(eq(tuviStars.vietnameseName, input.name))
          .limit(1);
        return result[0] || null;
      }),
  }),

  // Compatibility Router
  compatibility: router({
    // Calculate compatibility between two people
    calculate: publicProcedure
      .input(z.object({
        person1: z.object({
          fullName: z.string().min(1),
          birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        }),
        person2: z.object({
          fullName: z.string().min(1),
          birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        }),
      }))
      .mutation(async ({ input }) => {
        const result = calculateCompatibility(input.person1, input.person2);
        return result;
      }),

    // Get AI analysis for compatibility
    analyze: publicProcedure
      .input(z.object({
        person1: z.object({
          fullName: z.string().min(1),
          birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        }),
        person2: z.object({
          fullName: z.string().min(1),
          birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        }),
      }))
      .mutation(async ({ input }) => {
        const result = calculateCompatibility(input.person1, input.person2);
        const prompt = getCompatibilityAnalysisPrompt(result);

        const response = await invokeLLM({
          messages: [
            { role: "system", content: "Bạn là chuyên gia tử vi và thần số học Việt Nam với hơn 30 năm kinh nghiệm. Hãy phân tích chi tiết và đưa ra lời khuyên hữu ích." },
            { role: "user", content: prompt },
          ],
        });

        const analysis = response.choices[0]?.message?.content || "";
        return { result, analysis };
      }),
  }),
});

export type AppRouter = typeof appRouter;
