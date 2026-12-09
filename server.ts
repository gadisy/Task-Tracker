import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment variables.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25 MB limit for inline audio payload
  },
});

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post('/api/ai/parse-task', async (req: Request, res: Response) => {
  try {
    const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    if (!rawPrompt) {
      res.status(400).json({ error: 'Instruksi tugas tidak boleh kosong.' });
      return;
    }
    if (rawPrompt.length > 500) {
      res.status(400).json({ error: 'Instruksi terlalu panjang (maksimal 500 karakter).' });
      return;
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Ubah catatan/instruksi berikut menjadi satu item tugas terstruktur dalam Bahasa Indonesia.
Catatan pengguna: "${rawPrompt}"
Konteks waktu saat ini: Selasa, 8 Desember 2026.`,
      config: {
        systemInstruction:
          'Anda adalah asisten produktivitas TaskPulse. Ekstrak judul tugas yang ringkas dan dapat ditindaklanjuti, tentukan tingkat prioritas (Tinggi, Sedang, atau Rendah), format tenggat waktu dalam Bahasa Indonesia (contoh: "Hari ini, 17:00 WIB" atau "Besok, 10:00 WIB" atau "Jumat, 11 Des"), tentukan apakah masuk kelompok "today" (hari ini/24 jam ke depan) atau "week" (minggu ini), dan sarankan jam pengingat singkat (contoh: "16:00 WIB").',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: 'Judul tugas yang jelas dan ringkas dalam Bahasa Indonesia.',
            },
            priority: {
              type: Type.STRING,
              enum: ['Tinggi', 'Sedang', 'Rendah'],
              description: 'Tingkat urgensi tugas.',
            },
            deadline: {
              type: Type.STRING,
              description: 'Label tenggat waktu, misalnya "Hari ini, 17:00 WIB".',
            },
            deadlineGroup: {
              type: Type.STRING,
              enum: ['today', 'week'],
              description: 'Kelompok filter: today jika hari ini, week jika minggu ini.',
            },
            reminder: {
              type: Type.STRING,
              description: 'Jam pengingat singkat, misalnya "16:00 WIB".',
            },
          },
          required: ['title', 'priority', 'deadline', 'deadlineGroup', 'reminder'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({ task: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal memproses tugas dengan AI.';
    console.error('Error in /api/ai/parse-task:', message);
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/summarize-transcript', async (req: Request, res: Response) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : 'Meeting';
    const transcript = typeof req.body?.transcript === 'string' ? req.body.transcript.trim() : '';

    if (!transcript) {
      res.status(400).json({ error: 'Transkrip meeting tidak boleh kosong.' });
      return;
    }
    if (transcript.length > 30000) {
      res.status(400).json({ error: 'Transkrip terlalu panjang (maksimal 30.000 karakter).' });
      return;
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Judul Meeting: "${title}"
Transkrip:
${transcript}`,
      config: {
        systemInstruction:
          'Anda adalah asisten meeting AI TaskPulse. Buatlah ringkasan kesimpulan utama yang padat (1-2 kalimat dalam Bahasa Indonesia) dan daftar tindak lanjut (action items, 1 sampai 5 item) yang spesifik dan dapat langsung dijadikan tugas, lengkap dengan prioritasnya (Tinggi, Sedang, atau Rendah).',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'Kesimpulan utama rapat dalam 1-2 kalimat Bahasa Indonesia.',
            },
            actionItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {
                    type: Type.STRING,
                    description: 'Tugas tindak lanjut yang spesifik.',
                  },
                  priority: {
                    type: Type.STRING,
                    enum: ['Tinggi', 'Sedang', 'Rendah'],
                    description: 'Prioritas tindak lanjut.',
                  },
                },
                required: ['title', 'priority'],
              },
            },
          },
          required: ['summary', 'actionItems'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      summary: parsed.summary ?? 'Ringkasan meeting berhasil dibuat.',
      actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal merangkum transkrip dengan AI.';
    console.error('Error in /api/ai/summarize-transcript:', message);
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/transcribe-meeting', upload.single('audio'), async (req: Request, res: Response) => {
  try {
    const title = typeof req.body?.title === 'string' && req.body.title.trim()
      ? req.body.title.trim()
      : 'Rekaman Meeting';
    const file = req.file;

    if (!file) {
      res.status(400).json({ error: 'File audio rekaman wajib diunggah.' });
      return;
    }

    const mimeType = file.mimetype && file.mimetype.startsWith('audio/')
      ? file.mimetype
      : 'audio/mp3';
    const base64Audio = file.buffer.toString('base64');

    const ai = getAiClient();

    // Step 1: Transcribe audio using gemini-3.5-transcribe
    const transcribeResponse = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Audio,
            },
          },
          {
            text: 'Transkripsikan rekaman meeting ini secara akurat dalam bahasa yang digunakan (utamakan Bahasa Indonesia). Sertakan penanda waktu atau label pembicara jika terdengar jelas.',
          },
        ],
      },
    });

    const transcript = (transcribeResponse.text ?? '').trim();
    if (!transcript) {
      res.status(422).json({ error: 'Tidak ada percakapan yang terdeteksi dalam file audio.' });
      return;
    }

    // Step 2: Summarize & extract action items using gemini-4-hydrogen
    const summaryResponse = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Judul Meeting: "${title}"
Transkrip:
${transcript}`,
      config: {
        systemInstruction:
          'Anda adalah asisten meeting AI TaskPulse. Buatlah kesimpulan utama (1-2 kalimat dalam Bahasa Indonesia) dan daftar tindak lanjut (1-5 action items) dengan prioritas (Tinggi, Sedang, atau Rendah).',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            actionItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  priority: { type: Type.STRING, enum: ['Tinggi', 'Sedang', 'Rendah'] },
                },
                required: ['title', 'priority'],
              },
            },
          },
          required: ['summary', 'actionItems'],
        },
      },
    });

    const parsedSummary = JSON.parse((summaryResponse.text ?? '{}').trim());
    const ext = path.extname(file.originalname).replace('.', '').toUpperCase() || 'AUDIO';
    const sizeMb = Math.max(0.1, file.size / (1024 * 1024)).toFixed(1);

    res.json({
      transcript,
      summary: parsedSummary.summary ?? 'Ringkasan meeting berhasil dibuat dari rekaman audio.',
      actionItems: Array.isArray(parsedSummary.actionItems) ? parsedSummary.actionItems : [],
      fileMeta: `${ext} • ${sizeMb} MB`,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal mentranskripsi file audio dengan AI.';
    console.error('Error in /api/ai/transcribe-meeting:', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TaskPulse server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
