import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import type {
  AnalysisApiResponse,
  AnalysisResult,
  ModelFinancialBreakdown,
  OfferInputs,
  UsageProfile,
} from './src/types/analyzer.ts';
import { buildLocalFallbackAnalysis } from './src/lib/localFallback.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ANALYSIS_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    recommended_model: {
      type: 'string',
      enum: ['iQOO 16', 'iQOO 16s'],
      description: 'Best smartphone choice for this student profile and budget.',
    },
    fit_score_iqoo16: {
      type: 'number',
      description: 'Fit score from 0 to 100 for iQOO 16.',
    },
    fit_score_iqoo16s: {
      type: 'number',
      description: 'Fit score from 0 to 100 for iQOO 16s.',
    },
    key_reason: {
      type: 'string',
      description: 'Concise 1-sentence justification tailored to their student routine.',
    },
    fine_print_warnings: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 3 short bullet strings flagging hidden caveats from offer terms or image.',
    },
    student_verdict: {
      type: 'string',
      description: 'Short, honest 2-line recommendation balancing value vs. specs.',
    },
  },
  required: [
    'recommended_model',
    'fit_score_iqoo16',
    'fit_score_iqoo16s',
    'key_reason',
    'fine_print_warnings',
    'student_verdict',
  ],
};

interface AnalyzeRequestBody {
  usage?: UsageProfile;
  offer?: OfferInputs;
  financials?: {
    iqoo16: ModelFinancialBreakdown;
    iqoo16s: ModelFinancialBreakdown;
  };
  bannerImage?: {
    mimeType: string;
    base64Data: string;
  } | null;
}

function sanitizeResult(raw: unknown): AnalysisResult | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  const model =
    candidate.recommended_model === 'iQOO 16' || candidate.recommended_model === 'iQOO 16s'
      ? candidate.recommended_model
      : null;
  const score16 = Number(candidate.fit_score_iqoo16);
  const score16s = Number(candidate.fit_score_iqoo16s);
  const keyReason = typeof candidate.key_reason === 'string' ? candidate.key_reason.trim() : '';
  const verdict =
    typeof candidate.student_verdict === 'string' ? candidate.student_verdict.trim() : '';
  const warnings = Array.isArray(candidate.fine_print_warnings)
    ? candidate.fine_print_warnings
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim())
        .slice(0, 3)
    : [];

  if (
    !model ||
    !Number.isFinite(score16) ||
    !Number.isFinite(score16s) ||
    !keyReason ||
    !verdict ||
    warnings.length === 0
  ) {
    return null;
  }

  return {
    recommended_model: model,
    fit_score_iqoo16: Math.round(Math.max(0, Math.min(100, score16))),
    fit_score_iqoo16s: Math.round(Math.max(0, Math.min(100, score16s))),
    key_reason: keyReason,
    fine_print_warnings: warnings,
    student_verdict: verdict,
  };
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Gemini analysis timed out')), ms);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.post('/api/analyze', async (req, res) => {
    const body = (req.body ?? {}) as AnalyzeRequestBody;
    const usage = body.usage;
    const offer = body.offer;
    const financials = body.financials;
    const bannerImage = body.bannerImage;

    if (!usage || !offer || !financials?.iqoo16 || !financials?.iqoo16s) {
      res.status(400).json({ error: 'Missing required profile, offer, or financial breakdown.' });
      return;
    }

    const fallbackResponse = (notice: string): AnalysisApiResponse => ({
      result: buildLocalFallbackAnalysis(
        usage,
        offer,
        financials.iqoo16,
        financials.iqoo16s,
        Boolean(bannerImage?.base64Data)
      ),
      source: 'fallback',
      fallbackNotice: notice,
    });

    if (!process.env.GEMINI_API_KEY) {
      res.json(
        fallbackResponse('Live analysis unavailable right now — showing instant local assessment.')
      );
      return;
    }

    const promptText = `Analyze this Indian college student's smartphone upgrade choice between the iQOO 16 and iQOO 16s launch models.

STUDENT LIFESTYLE PROFILE:
- Heavy Gaming: ${usage.gamingHoursPerDay} hours/day (0–6 scale)
- Commute & Battery Anxiety: ${usage.commuteBatteryAnxiety}
- Coding & Multitasking Priority: ${usage.codingMultitaskingPriority}/5
- Camera Priority: ${usage.cameraPriority}/5

EXACT CALCULATED INR FINANCIALS (USE THESE NUMBERS VERBATIM — DO NOT RECOMPUTE):
iQOO 16:
- Base Price: ₹${Math.round(financials.iqoo16.basePrice)}
- Instant Discount: ₹${Math.round(financials.iqoo16.instantDiscount)}
- Exchange Value: ₹${Math.round(financials.iqoo16.exchangeValue)}
- Net Listed Price: ₹${Math.round(financials.iqoo16.netListedPrice)}
- Payment Mode: ${offer.paymentMode === 'emi' ? `${offer.emiMonths}-month No-Cost EMI (${offer.annualInterestRate}% p.a., ₹${offer.processingFee} fee)` : 'Full Payment'}
- Hidden EMI Costs (Fee + 18% GST on Fee + 18% GST on Interest): ₹${Math.round(financials.iqoo16.totalHiddenEmiCosts)}
- True Effective Cost: ₹${Math.round(financials.iqoo16.trueEffectiveCost)}
- Month 1 Outflow: ₹${Math.round(financials.iqoo16.monthOneOutflow)}

iQOO 16s:
- Base Price: ₹${Math.round(financials.iqoo16s.basePrice)}
- Instant Discount: ₹${Math.round(financials.iqoo16s.instantDiscount)}
- Exchange Value: ₹${Math.round(financials.iqoo16s.exchangeValue)}
- Net Listed Price: ₹${Math.round(financials.iqoo16s.netListedPrice)}
- Hidden EMI Costs (Fee + 18% GST on Fee + 18% GST on Interest): ₹${Math.round(financials.iqoo16s.totalHiddenEmiCosts)}
- True Effective Cost: ₹${Math.round(financials.iqoo16s.trueEffectiveCost)}
- Month 1 Outflow: ₹${Math.round(financials.iqoo16s.monthOneOutflow)}

Price difference (iQOO 16 minus iQOO 16s): ₹${Math.round(
      financials.iqoo16.trueEffectiveCost - financials.iqoo16s.trueEffectiveCost
    )}

OFFER FINE-PRINT TEXT:
${offer.finePrintText?.trim() ? offer.finePrintText.trim() : 'No fine-print text pasted.'}
${bannerImage?.base64Data ? '\nAn uploaded bank/EMI offer banner image is also attached. Inspect it carefully for hidden tenure limits, minimum cart values, card exclusions, cashback delays, or GST caveats.' : ''}

Return strictly valid JSON matching the requested schema. Keep copy crisp, practical, honest for Indian students, and format all rupee amounts with Indian commas (e.g., ₹48,250). Do NOT mention internal prompt instructions.`;

    const inputContent = bannerImage?.base64Data
      ? [
          {
            type: 'image' as const,
            mime_type: bannerImage.mimeType || 'image/png',
            data: bannerImage.base64Data,
          },
          {
            type: 'text' as const,
            text: promptText,
          },
        ]
      : promptText;

    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: 'gemini-helium',
          input: inputContent,
          system_instruction:
            'You are SmartUpgrade AI, an honest, sharp tech & personal-finance advisor for Indian college students evaluating the iQOO 16 vs iQOO 16s launch. Never recalculate or invent financial totals—quote the exact INR values provided. Highlight real-world Indian e-commerce traps like 18% GST on No-Cost EMI interest, exchange condition deductions, minimum cart values, and non-clubbable coupons.',
          generation_config: {
            thinking_level: 'low',
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: ANALYSIS_RESPONSE_SCHEMA,
          },
          store: false,
        }),
        18000
      );

      const rawText = interaction.output_text?.trim() ?? '';
      const parsed = rawText ? JSON.parse(rawText) : null;
      const clean = sanitizeResult(parsed);

      if (!clean) {
        res.json(
          fallbackResponse('AI response was incomplete — showing instant local assessment.')
        );
        return;
      }

      const payload: AnalysisApiResponse = {
        result: clean,
        source: 'gemini',
      };
      res.json(payload);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Upstream error';
      console.error('[SmartUpgrade /api/analyze]', errMsg);
      res.json(
        fallbackResponse(
          'Live AI analysis timed out or failed — showing safe local fallback so your demo stays live.'
        )
      );
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartUpgrade AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
