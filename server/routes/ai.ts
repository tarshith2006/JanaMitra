import express, { Router } from 'express';
import { z } from 'zod';
import {
  buildGramSevaSystemPrompt,
  formatGeminiError,
  GEMINI_MODELS,
  getGeminiClient,
  withExponentialRetry,
} from '../lib/gemini.ts';
import { sendError } from '../middleware/auth.ts';

export const aiRouter = Router();

const chatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  text: z.string().trim().min(1).max(4000),
});

const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(40),
  role: z.enum(['citizen_guide', 'scheme_advisor', 'cyber_safety_coach']).default('citizen_guide'),
  mode: z.enum(['standard', 'fast']).default('standard'),
  lang: z.enum(['en', 'te', 'hi']).default('en'),
  stream: z.boolean().default(true),
});

const transcribeRequestSchema = z.object({
  audioBase64: z.string().min(20).max(16_000_000),
  mimeType: z.string().trim().min(3).max(100),
  languageHint: z.enum(['en', 'te', 'hi']).optional(),
});

// Multi-turn Gemini chat with role-based system instructions & SSE streaming
aiRouter.post('/chat', async (req, res) => {
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message || 'Invalid chat payload.'
    );
  }

  const { messages, role, mode, lang, stream } = parsed.data;
  const lastMessage = messages[messages.length - 1];
  if (lastMessage.role !== 'user') {
    return sendError(res, 400, 'VALIDATION_ERROR', 'The latest chat message must come from the user.');
  }

  const model = mode === 'fast' ? GEMINI_MODELS.chatFast : GEMINI_MODELS.chatStandard;
  const systemInstruction = buildGramSevaSystemPrompt(role, lang, 'chat');

  // Build alternating history strictly prior to the latest user turn
  const priorHistory = messages.slice(0, -1).map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
  }));

  try {
    const ai = getGeminiClient();
    const chat = ai.chats.create({
      model,
      history: priorHistory,
      config: {
        systemInstruction,
      },
    });

    if (!stream) {
      const response = await withExponentialRetry(() =>
        chat.sendMessage({ message: lastMessage.text })
      );
      return res.json({
        reply: response.text ?? '',
        model,
      });
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const streamResponse = await withExponentialRetry(() =>
      chat.sendMessageStream({ message: lastMessage.text })
    );

    let fullText = '';
    for await (const chunk of streamResponse) {
      const delta = chunk.text ?? '';
      if (delta) {
        fullText += delta;
        res.write(`data: ${JSON.stringify({ delta })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true, model, fullText })}\n\n`);
    res.end();
  } catch (err) {
    const formatted = formatGeminiError(err);
    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: formatted.message, code: formatted.code })}\n\n`);
      res.end();
      return;
    }
    return sendError(res, formatted.status, formatted.code, formatted.message);
  }
});

// Microphone / uploaded audio transcription via gemini-3.5-transcribe
aiRouter.post('/transcribe', express.json({ limit: '12mb' }), async (req, res) => {
  const parsed = transcribeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message || 'Invalid audio transcription payload.'
    );
  }

  const { audioBase64, mimeType, languageHint } = parsed.data;
  const cleanMimeType = mimeType.split(';')[0]?.trim().toLowerCase() || '';

  if (!cleanMimeType.startsWith('audio/')) {
    return sendError(res, 400, 'INVALID_AUDIO_TYPE', 'Please provide a valid audio recording.');
  }

  const hintText =
    languageHint === 'te'
      ? 'Transcribe this audio accurately. The speaker may speak Telugu or English. Output only the clean transcript text without commentary.'
      : languageHint === 'hi'
        ? 'Transcribe this audio accurately. The speaker may speak Hindi or English. Output only the clean transcript text without commentary.'
        : 'Transcribe this audio accurately in the language spoken (English, Telugu, or Hindi). Output only the clean transcript text without commentary.';

  try {
    const ai = getGeminiClient();
    const response = await withExponentialRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODELS.transcribe,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMimeType,
                data: audioBase64,
              },
            },
            { text: hintText },
          ],
        },
      })
    );

    const transcript = (response.text ?? '').trim();
    return res.json({
      transcript,
      model: GEMINI_MODELS.transcribe,
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return sendError(res, formatted.status, formatted.code, formatted.message);
  }
});
