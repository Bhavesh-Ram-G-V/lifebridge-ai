import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { analyzeCrisisWithGemini } from './server/geminiTriage.ts';
import type { OutputLanguage, TriageRequestInput } from './src/types/emergency.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/config-status', (_req, res) => {
    const serverKeyConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
    res.json({ serverKeyConfigured });
  });

  app.post('/api/triage', async (req, res) => {
    try {
      const serverKey = process.env.GEMINI_API_KEY?.trim();
      const sessionKeyHeader = req.headers['x-gemini-session-key'];
      const sessionKey =
        typeof sessionKeyHeader === 'string' ? sessionKeyHeader.trim() : '';
      const activeKey = serverKey || sessionKey;

      if (!activeKey) {
        res.status(401).json({
          code: 'MISSING_API_KEY',
          error:
            'No Gemini API key configured. Add a key in API Key Settings or configure GEMINI_API_KEY on the server.',
        });
        return;
      }

      const body = (req.body ?? {}) as Partial<TriageRequestInput>;
      const outputLanguage: OutputLanguage = body.outputLanguage === 'hi' ? 'hi' : 'en';

      const payload: TriageRequestInput = {
        text: typeof body.text === 'string' ? body.text : '',
        outputLanguage,
        presetId: body.presetId,
        image:
          body.image &&
          typeof body.image.mimeType === 'string' &&
          typeof body.image.base64Data === 'string'
            ? body.image
            : undefined,
        audio:
          body.audio &&
          typeof body.audio.mimeType === 'string' &&
          typeof body.audio.base64Data === 'string'
            ? body.audio
            : undefined,
      };

      const { analysis, modelUsed } = await analyzeCrisisWithGemini(payload, activeKey);
      res.json({ analysis, mode: 'live', modelUsed });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unexpected server error during emergency triage.';
      const status =
        message.includes('API key') || message.includes('PERMISSION_DENIED') || message.includes('403')
          ? 403
          : message.includes('404') || message.toLowerCase().includes('not found')
            ? 404
            : 400;
      res.status(status).json({ error: message });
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
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LIFEBridge AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
