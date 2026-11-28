import { Modality, type LiveServerMessage } from '@google/genai';
import type { IncomingMessage, Server as HttpServer } from 'http';
import type { Duplex } from 'stream';
import { WebSocket, WebSocketServer } from 'ws';
import {
  buildGramSevaSystemPrompt,
  formatGeminiError,
  GEMINI_MODELS,
  getGeminiClient,
  type AssistantLang,
  type AssistantRole,
} from './lib/gemini.ts';

const ALLOWED_ROLES = new Set<AssistantRole>([
  'citizen_guide',
  'scheme_advisor',
  'cyber_safety_coach',
]);
const ALLOWED_LANGS = new Set<AssistantLang>(['en', 'te', 'hi']);
const ALLOWED_VOICES = new Set(['Zephyr', 'Kore', 'Puck', 'Charon', 'Fenrir']);

function isOriginAllowed(origin: string | undefined, host: string | undefined): boolean {
  if (!origin) return true;
  const configuredOrigin = process.env.CORS_ORIGIN?.trim();
  if (configuredOrigin && origin === configuredOrigin) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  if (origin.endsWith('.run.app')) return true;
  if (host) {
    try {
      const parsed = new URL(origin);
      if (parsed.host === host) return true;
    } catch {
      return false;
    }
  }
  return false;
}

function safeSend(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

export function attachLiveVoiceBridge(httpServer: HttpServer) {
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request: IncomingMessage, socket: Duplex, head: Buffer) => {
    const reqUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
    if (reqUrl.pathname !== '/api/ai/live') {
      // Let Vite or other upgrade handlers process non-Live paths
      return;
    }

    if (!isOriginAllowed(request.headers.origin, request.headers.host)) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
      return;
    }

    wss.handleUpgrade(request, socket, head, (clientWs) => {
      wss.emit('connection', clientWs, request);
    });
  });

  wss.on('connection', async (clientWs: WebSocket, request: IncomingMessage) => {
    const reqUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
    const rawRole = (reqUrl.searchParams.get('role') || 'citizen_guide') as AssistantRole;
    const rawLang = (reqUrl.searchParams.get('lang') || 'en') as AssistantLang;
    const rawVoice = reqUrl.searchParams.get('voice') || 'Zephyr';

    const role: AssistantRole = ALLOWED_ROLES.has(rawRole) ? rawRole : 'citizen_guide';
    const lang: AssistantLang = ALLOWED_LANGS.has(rawLang) ? rawLang : 'en';
    const voiceName = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Zephyr';

    let closedByClient = false;

    let sessionPromise: ReturnType<ReturnType<typeof getGeminiClient>['live']['connect']>;
    try {
      const ai = getGeminiClient();
      sessionPromise = ai.live.connect({
        model: GEMINI_MODELS.liveVoice,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildGramSevaSystemPrompt(role, lang, 'voice'),
        },
        callbacks: {
          onopen: () => {
            safeSend(clientWs, {
              type: 'ready',
              model: GEMINI_MODELS.liveVoice,
              voice: voiceName,
              role,
              lang,
            });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (!content) return;

            if (content.interrupted) {
              safeSend(clientWs, { type: 'interrupted' });
            }

            if (content.inputTranscription?.text) {
              safeSend(clientWs, {
                type: 'inputTranscript',
                text: content.inputTranscription.text,
              });
            }

            if (content.outputTranscription?.text) {
              safeSend(clientWs, {
                type: 'outputTranscript',
                text: content.outputTranscription.text,
              });
            }

            for (const part of content.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend(clientWs, {
                  type: 'audio',
                  data: part.inlineData.data,
                });
              }
            }

            if (content.turnComplete) {
              safeSend(clientWs, { type: 'turnComplete' });
            }
          },
          onerror: (err: unknown) => {
            const formatted = formatGeminiError(err);
            safeSend(clientWs, {
              type: 'error',
              code: formatted.code,
              message: formatted.message,
            });
          },
          onclose: () => {
            if (!closedByClient) {
              safeSend(clientWs, { type: 'closed' });
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.close();
              }
            }
          },
        },
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      safeSend(clientWs, {
        type: 'error',
        code: formatted.code,
        message: formatted.message,
      });
      clientWs.close();
      return;
    }

    // Handle connection rejection cleanly
    sessionPromise.catch((err: unknown) => {
      const formatted = formatGeminiError(err);
      safeSend(clientWs, {
        type: 'error',
        code: formatted.code,
        message: formatted.message,
      });
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.close();
      }
    });

    clientWs.on('message', (raw) => {
      let msg: { type?: string; data?: string; text?: string };
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      sessionPromise
        .then((session) => {
          if (closedByClient) return;
          if (msg.type === 'audio' && typeof msg.data === 'string' && msg.data.length > 0) {
            session.sendRealtimeInput({
              audio: {
                data: msg.data,
                mimeType: 'audio/pcm;rate=16000',
              },
            });
          } else if (msg.type === 'text' && typeof msg.text === 'string' && msg.text.trim()) {
            session.sendRealtimeInput({ text: msg.text.trim() });
          }
        })
        .catch(() => {
          // Handled by sessionPromise rejection above
        });
    });

    clientWs.on('close', () => {
      closedByClient = true;
      sessionPromise
        .then((session) => {
          session.close();
        })
        .catch(() => {
          // Session never opened
        });
    });
  });
}
