import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, Modality } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const TTS_CACHE_VERSION = 'v2-santai-puck';
const TTS_CACHE_DIR = path.resolve(__dirname, '.tts-cache');
try {
  fs.mkdirSync(TTS_CACHE_DIR, { recursive: true });
} catch {
  // ignore if read-only fs
}

const COMMON_HTTP_OPTIONS = {
  timeout: 5000,
  headers: {
    'User-Agent': 'aistudio-build',
  },
};

// Audio TTS requires v1beta on @google/genai
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: COMMON_HTTP_OPTIONS,
    })
  : null;

// Live API fallback client (also requires v1beta)
const liveAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: COMMON_HTTP_OPTIONS,
    })
  : null;

const ttsCache = new Map<string, string>();
const inFlightTts = new Map<string, Promise<string>>();
const modelCooldownUntil = new Map<string, number>();
const COOLDOWN_FILE = path.join(TTS_CACHE_DIR, 'cooldown.json');
const MAX_TTS_CACHE = 300;
const RATE_LIMIT_COOLDOWN_MS = 30 * 60 * 1000;
const TIMEOUT_COOLDOWN_MS = 3 * 60 * 1000;

try {
  if (fs.existsSync(COOLDOWN_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(COOLDOWN_FILE, 'utf8')) as Record<string, number>;
    const now = Date.now();
    for (const [m, until] of Object.entries(parsed)) {
      if (typeof until === 'number' && until > now) {
        modelCooldownUntil.set(m, until);
      }
    }
  }
} catch {
  // ignore corrupted cooldown cache
}

function setModelCooldown(model: string, durationMs: number) {
  const until = Date.now() + durationMs;
  modelCooldownUntil.set(model, until);
  try {
    const obj: Record<string, number> = {};
    const now = Date.now();
    for (const [k, v] of modelCooldownUntil.entries()) {
      if (v > now) obj[k] = v;
    }
    fs.writeFileSync(COOLDOWN_FILE, JSON.stringify(obj));
  } catch {
    // ignore write errors
  }
}

const ZOOKEEPER_SPEECH_STYLE =
  'Friendly, warm, cheerful young Malaysian male zookeeper speaking relaxed, casual everyday conversational Bahasa Melayu (santai, mesra, tidak baku) to a 5-year-old child.';

function getCacheHash(text: string): string {
  return crypto
    .createHash('sha256')
    .update(`${TTS_CACHE_VERSION}|${text}`)
    .digest('hex')
    .slice(0, 32);
}

function readCachedWav(text: string): string | null {
  const mem = ttsCache.get(text);
  if (mem) return mem;

  const filePath = path.join(TTS_CACHE_DIR, `${getCacheHash(text)}.wav`);
  try {
    if (fs.existsSync(filePath)) {
      const base64 = fs.readFileSync(filePath).toString('base64');
      rememberTtsMemory(text, base64);
      return base64;
    }
  } catch {
    // ignore disk read errors
  }
  return null;
}

function rememberTtsMemory(key: string, base64Audio: string) {
  if (ttsCache.size >= MAX_TTS_CACHE) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey !== undefined) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, base64Audio);
}

function persistCachedWav(text: string, base64Audio: string) {
  rememberTtsMemory(text, base64Audio);
  const filePath = path.join(TTS_CACHE_DIR, `${getCacheHash(text)}.wav`);
  try {
    fs.writeFileSync(filePath, Buffer.from(base64Audio, 'base64'));
  } catch {
    // ignore disk write errors
  }
}

function isModelOnCooldown(model: string): boolean {
  const until = modelCooldownUntil.get(model);
  if (!until) return false;
  if (Date.now() >= until) {
    modelCooldownUntil.delete(model);
    return false;
  }
  return true;
}

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const anyErr = err as { status?: number; statusCode?: number; message?: string };
  return (
    anyErr.status === 429 ||
    anyErr.statusCode === 429 ||
    Boolean(anyErr.message && /429|rate limit|too_many_requests|resource_exhausted/i.test(anyErr.message))
  );
}

function pcm24kToWavBase64(pcmData: Buffer): string {
  const numChannels = 1;
  const sampleRate = 24000;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmData.length;

  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size (PCM)
  header.writeUInt16LE(1, 20); // AudioFormat (1 = PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmData]).toString('base64');
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function generateWithUnaryTts(
  model: 'gemini-3.8-flash-tts' | 'gemini-3.8-flash-lite-tts',
  text: string
): Promise<string | null> {
  if (!audioAi || isModelOnCooldown(model)) return null;
  try {
    const interaction = await withTimeout(
      audioAi.interactions.create({
        model,
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: ZOOKEEPER_SPEECH_STYLE,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'ms-MY',
              voice: 'Puck',
            },
          ],
        },
        store: false,
      }),
      4500,
      model
    );
    const data = interaction.output_audio?.data;
    return data || null;
  } catch (err) {
    if (isRateLimitError(err)) {
      setModelCooldown(model, RATE_LIMIT_COOLDOWN_MS);
    } else {
      setModelCooldown(model, TIMEOUT_COOLDOWN_MS);
    }
    return null;
  }
}

async function generateWithLiveFallback(text: string): Promise<string | null> {
  if (!liveAi || isModelOnCooldown('gemini-4-live')) return null;
  return new Promise<string | null>((resolve) => {
    let settled = false;
    let sessionRef: { close: () => void } | null = null;
    const chunks: Buffer[] = [];

    const finish = (result: string | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      try {
        sessionRef?.close();
      } catch {
        // ignore close error
      }
      resolve(result);
    };

    const timeout = setTimeout(() => {
      if (chunks.length > 0) {
        finish(pcm24kToWavBase64(Buffer.concat(chunks)));
      } else {
        finish(null);
      }
    }, 10000);

    liveAi.live
      .connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: 'Puck',
              },
            },
          },
          systemInstruction:
            'You are a friendly, warm, relaxed young Malaysian male zookeeper speaking casual everyday Bahasa Melayu (santai, mesra, tidak baku) to a 5-year-old child. Speak ONLY the exact Malay sentence given by the user word-for-word, warmly and clearly, without adding any extra words, greetings, or explanations.',
        },
        callbacks: {
          onmessage: (message) => {
            for (const part of message.serverContent?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                chunks.push(Buffer.from(part.inlineData.data, 'base64'));
              }
            }
            if (message.serverContent?.turnComplete) {
              if (chunks.length > 0) {
                finish(pcm24kToWavBase64(Buffer.concat(chunks)));
              } else {
                finish(null);
              }
            }
          },
          onerror: (err) => {
            if (isRateLimitError(err)) {
              setModelCooldown('gemini-4-live', RATE_LIMIT_COOLDOWN_MS);
            }
            finish(null);
          },
          onclose: () => {
            if (!settled) {
              if (chunks.length > 0) {
                finish(pcm24kToWavBase64(Buffer.concat(chunks)));
              } else {
                finish(null);
              }
            }
          },
        },
      })
      .then((session) => {
        if (settled) {
          try {
            session.close();
          } catch {
            // ignore
          }
          return;
        }
        sessionRef = session;
        session.sendClientContent({
          turns: [
            {
              role: 'user',
              parts: [
                {
                  text: `Baca tepat perkataan ini sahaja dengan nada santai dan mesra:\n${text}`,
                },
              ],
            },
          ],
          turnComplete: true,
        });
      })
      .catch((err) => {
        if (isRateLimitError(err)) {
          setModelCooldown('gemini-4-live', RATE_LIMIT_COOLDOWN_MS);
        } else {
          setModelCooldown('gemini-4-live', TIMEOUT_COOLDOWN_MS);
        }
        finish(null);
      });
  });
}

async function synthesizeZookeeperSpeech(text: string): Promise<string> {
  const existingFlight = inFlightTts.get(text);
  if (existingFlight) {
    return existingFlight;
  }

  const job = (async () => {
    const flashAudio = await generateWithUnaryTts('gemini-3.8-flash-tts', text);
    if (flashAudio) {
      persistCachedWav(text, flashAudio);
      return flashAudio;
    }

    const liveAudio = await generateWithLiveFallback(text);
    if (liveAudio) {
      persistCachedWav(text, liveAudio);
      return liveAudio;
    }

    const liteAudio = await generateWithUnaryTts('gemini-3.8-flash-lite-tts', text);
    if (liteAudio) {
      persistCachedWav(text, liteAudio);
      return liteAudio;
    }

    throw new Error('All TTS models unavailable');
  })().finally(() => {
    inFlightTts.delete(text);
  });

  inFlightTts.set(text, job);
  return job;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/tts', async (req: Request, res: Response) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!rawText) {
      res.status(400).json({ error: 'Text is required' });
      return;
    }
    const text = rawText.slice(0, 600);

    if (!audioAi && !liveAi) {
      res.status(503).json({ error: 'TTS service not configured' });
      return;
    }

    const cached = readCachedWav(text);
    if (cached) {
      res.json({ audio: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    try {
      const audioData = await synthesizeZookeeperSpeech(text);
      res.json({
        audio: audioData,
        mimeType: 'audio/wav',
        cached: false,
      });
    } catch (err) {
      console.error('Gemini TTS error:', err);
      res.status(502).json({ error: 'Failed to generate speech' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zoo Santuari server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
