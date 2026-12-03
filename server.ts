import crypto from 'crypto';
import 'dotenv/config';
import express from 'express';
import http from 'http';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';
import {
  DEFAULT_PRINCIPLE_ORDER,
  FacilitatorInfo,
  ParticipantInfo,
  SessionSnapshot,
  SessionStatus,
  computeConsolidatedTower,
  isValidPrincipleOrder,
} from './src/shared/principles.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  organization: string;
  message: string;
  createdAt: string;
}

const SESSION_INACTIVITY_TIMEOUT_MS =
  Math.max(1, Number(process.env.SESSION_TIMEOUT_MINUTES) || 90) * 60 * 1000;

interface InternalSessionState {
  sessionId: string;
  sessionName: string;
  startedAt: string;
  status: SessionStatus;
  facilitator: FacilitatorInfo | null;
  participants: Map<string, ParticipantInfo>;
  updatedAt: string;
  lastActivityAt: number;
}

function createFreshSession(): InternalSessionState {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  return {
    sessionId: crypto.randomUUID(),
    sessionName: '',
    startedAt: nowIso,
    status: 'idle',
    facilitator: null,
    participants: new Map<string, ParticipantInfo>(),
    updatedAt: nowIso,
    lastActivityAt: nowMs,
  };
}

function touchSessionActivity(target: InternalSessionState): string {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  target.lastActivityAt = nowMs;
  target.updatedAt = nowIso;
  return nowIso;
}

function hasActiveSessionData(target: InternalSessionState): boolean {
  return (
    target.status !== 'idle' ||
    target.facilitator !== null ||
    target.participants.size > 0
  );
}

let session: InternalSessionState = createFreshSession();
const contactSubmissions: ContactSubmission[] = [];

function buildSnapshot(): SessionSnapshot {
  const participantsList = Array.from(session.participants.values()).sort(
    (a, b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime()
  );
  const includedParticipants = participantsList.filter((p) => !p.excludedFromResults);
  const consolidated =
    session.status === 'results' ? computeConsolidatedTower(includedParticipants) : [];

  return {
    sessionId: session.sessionId,
    sessionName: session.sessionName,
    startedAt: session.startedAt,
    status: session.status,
    facilitator: session.facilitator,
    participants: participantsList,
    consolidated,
    updatedAt: session.updatedAt,
  };
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  app.use(express.json({ limit: '1mb' }));

  const broadcastState = (eventType: string) => {
    const payload = JSON.stringify({
      type: 'session:state',
      event: eventType,
      payload: buildSnapshot(),
    });

    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  };

  const checkSessionInactivity = (): boolean => {
    if (
      hasActiveSessionData(session) &&
      Date.now() - session.lastActivityAt >= SESSION_INACTIVITY_TIMEOUT_MS
    ) {
      session = createFreshSession();
      broadcastState('session:expired');
      return true;
    }
    return false;
  };

  wss.on('connection', (ws) => {
    checkSessionInactivity();
    ws.send(
      JSON.stringify({
        type: 'session:state',
        event: 'init',
        payload: buildSnapshot(),
      })
    );
  });

  // Periodic keep-alive ping for WebSockets (does NOT count as user activity)
  const heartbeat = setInterval(() => {
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.ping();
      }
    }
  }, 30000);

  // Check every minute for sessions inactive for more than 1.5 hours (90 minutes)
  const inactivityWatcher = setInterval(() => {
    checkSessionInactivity();
  }, 60000);

  wss.on('close', () => {
    clearInterval(heartbeat);
    clearInterval(inactivityWatcher);
  });

  // --- API ROUTES ---

  app.get('/api/session', (_req, res) => {
    checkSessionInactivity();
    res.json(buildSnapshot());
  });

  app.post('/api/session/facilitator', (req, res) => {
    checkSessionInactivity();
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const rawSessionName =
      typeof req.body?.sessionName === 'string' ? req.body.sessionName.trim() : '';
    const existingToken = typeof req.body?.facilitatorId === 'string' ? req.body.facilitatorId : '';

    // Allow the active facilitator to re-enter their own session seamlessly
    if (session.facilitator) {
      if (existingToken && session.facilitator.id === existingToken) {
        touchSessionActivity(session);
        res.json({
          facilitator: session.facilitator,
          snapshot: buildSnapshot(),
        });
        return;
      }
      res.status(409).json({
        error: 'Ya existe un facilitador activo en esta sesión. Solo está habilitado el ingreso como participante.',
        snapshot: buildSnapshot(),
      });
      return;
    }

    if (rawSessionName.length < 2 || rawSessionName.length > 100) {
      res.status(400).json({
        error: 'Ingresa un nombre válido para la sesión (entre 2 y 100 caracteres).',
      });
      return;
    }

    const facilitatorName = rawName.length >= 2 ? rawName.slice(0, 60) : 'Facilitador';
    const now = touchSessionActivity(session);

    const facilitator: FacilitatorInfo = {
      id: crypto.randomUUID(),
      name: facilitatorName,
      joinedAt: now,
    };

    session.facilitator = facilitator;
    session.sessionName = rawSessionName;
    session.startedAt = now;
    if (session.status === 'idle') {
      session.status = 'active';
    }

    broadcastState('facilitator:joined');

    res.status(201).json({
      facilitator,
      snapshot: buildSnapshot(),
    });
  });

  app.post('/api/session/participants', (req, res) => {
    checkSessionInactivity();
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (rawName.length < 2 || rawName.length > 60) {
      res.status(400).json({
        error: 'Ingresa un nombre válido de entre 2 y 60 caracteres.',
      });
      return;
    }

    const now = touchSessionActivity(session);
    const participant: ParticipantInfo = {
      id: crypto.randomUUID(),
      name: rawName,
      order: [...DEFAULT_PRINCIPLE_ORDER],
      hasReordered: false,
      excludedFromResults: false,
      joinedBeforeFacilitator: session.facilitator === null,
      joinedAt: now,
      updatedAt: now,
    };

    session.participants.set(participant.id, participant);
    if (session.status === 'idle') {
      session.status = 'active';
    }

    broadcastState('participant:joined');

    res.status(201).json({
      participant,
      snapshot: buildSnapshot(),
    });
  });

  app.put('/api/session/participants/:id/order', (req, res) => {
    checkSessionInactivity();
    const participantId = req.params.id;
    const participant = session.participants.get(participantId);

    if (!participant) {
      res.status(404).json({
        error: 'No se encontró tu registro en la sesión actual. Vuelve a ingresar tu nombre.',
      });
      return;
    }

    if (session.status === 'results') {
      res.status(403).json({
        error: 'El facilitador ya publicó los resultados. Ya no es posible modificar el orden de los bloques.',
        snapshot: buildSnapshot(),
      });
      return;
    }

    const nextOrder = req.body?.order;
    if (!isValidPrincipleOrder(nextOrder)) {
      res.status(400).json({
        error: 'El orden enviado no contiene los 12 principios válidos.',
      });
      return;
    }

    const now = touchSessionActivity(session);
    const hasChangedFromDefault = nextOrder.some((id, idx) => id !== DEFAULT_PRINCIPLE_ORDER[idx]);

    participant.order = [...nextOrder];
    participant.hasReordered = participant.hasReordered || hasChangedFromDefault;
    participant.updatedAt = now;

    broadcastState('participant:reordered');

    res.json({
      participant,
      snapshot: buildSnapshot(),
    });
  });

  app.post('/api/session/participants/:id/confirm', (req, res) => {
    checkSessionInactivity();
    const participantId = req.params.id;
    const participant = session.participants.get(participantId);

    if (!participant) {
      res.status(404).json({
        error: 'No se encontró tu registro en la sesión actual.',
      });
      return;
    }

    const now = touchSessionActivity(session);
    participant.joinedBeforeFacilitator = false;
    participant.updatedAt = now;

    broadcastState('participant:confirmed');

    res.json({
      participant,
      snapshot: buildSnapshot(),
    });
  });

  app.delete('/api/session/participants/:id', (req, res) => {
    checkSessionInactivity();
    const participantId = req.params.id;
    const participant = session.participants.get(participantId);

    if (!participant) {
      res.json({
        ok: true,
        snapshot: buildSnapshot(),
      });
      return;
    }

    if (session.status === 'results') {
      res.status(403).json({
        error: 'La sesión ya publicó sus resultados y no permite salir de la sala.',
        snapshot: buildSnapshot(),
      });
      return;
    }

    if (session.facilitator !== null && !participant.joinedBeforeFacilitator) {
      res.status(403).json({
        error: 'La sesión ya se encuentra en curso.',
        snapshot: buildSnapshot(),
      });
      return;
    }

    session.participants.delete(participantId);

    if (session.facilitator === null && session.participants.size === 0) {
      session.status = 'idle';
    }

    touchSessionActivity(session);
    broadcastState('participant:left');

    res.json({
      ok: true,
      snapshot: buildSnapshot(),
    });
  });

  app.post('/api/session/results', (req, res) => {
    checkSessionInactivity();
    const facilitatorId = typeof req.body?.facilitatorId === 'string' ? req.body.facilitatorId : '';
    const rawExcludedIds = Array.isArray(req.body?.excludedParticipantIds)
      ? req.body.excludedParticipantIds.filter((id: unknown): id is string => typeof id === 'string')
      : [];

    if (!session.facilitator || (facilitatorId && session.facilitator.id !== facilitatorId)) {
      res.status(403).json({
        error: 'Solo el facilitador activo puede publicar los resultados de la sesión.',
      });
      return;
    }

    if (session.participants.size === 0) {
      res.status(400).json({
        error: 'Aún no hay participantes en la sesión para consolidar resultados.',
      });
      return;
    }

    const excludedSet = new Set<string>(rawExcludedIds);
    let includedCount = 0;
    for (const participant of session.participants.values()) {
      if (!excludedSet.has(participant.id)) {
        includedCount += 1;
      }
    }

    if (includedCount === 0) {
      res.status(400).json({
        error: 'Debe quedar al menos un participante incluido en el cómputo para consolidar los resultados.',
      });
      return;
    }

    for (const participant of session.participants.values()) {
      participant.excludedFromResults = excludedSet.has(participant.id);
    }

    session.status = 'results';
    touchSessionActivity(session);

    broadcastState('session:results');

    res.json({
      snapshot: buildSnapshot(),
    });
  });

  app.post('/api/session/end', (req, res) => {
    checkSessionInactivity();
    const facilitatorId = typeof req.body?.facilitatorId === 'string' ? req.body.facilitatorId : '';

    if (session.facilitator && facilitatorId && session.facilitator.id !== facilitatorId) {
      res.status(403).json({
        error: 'Solo el facilitador activo puede terminar la sesión.',
      });
      return;
    }

    session = createFreshSession();
    broadcastState('session:ended');

    res.json({
      snapshot: buildSnapshot(),
    });
  });

  app.post('/api/contact', async (req, res) => {
    const CONTACT_RECIPIENT = 'javier@powerflow.work';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const organization = typeof req.body?.organization === 'string' ? req.body.organization.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.length < 2) {
      res.status(400).json({ error: 'Ingresa tu nombre completo.' });
      return;
    }
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Cuéntanos un poco más sobre tu equipo (mínimo 10 caracteres).' });
      return;
    }

    const submission: ContactSubmission = {
      id: crypto.randomUUID(),
      name: name.slice(0, 80),
      email: email.slice(0, 120),
      organization: organization.slice(0, 100),
      message: message.slice(0, 1000),
      createdAt: new Date().toISOString(),
    };

    contactSubmissions.push(submission);

    const subject = `Contacto Retrospectiva Ágil — ${submission.name}`;
    const textBody = [
      `Nuevo mensaje desde Retrospectiva de los principios de agilidad`,
      ``,
      `Nombre: ${submission.name}`,
      `Correo: ${submission.email}`,
      `Equipo / Organización: ${submission.organization || 'No especificado'}`,
      ``,
      `Mensaje:`,
      submission.message,
    ].join('\n');

    let deliveredVia: 'smtp' | 'formsubmit' | 'mailto_fallback' = 'mailto_fallback';

    // 1. Direct SMTP delivery when configured in environment secrets
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const port = Number(process.env.SMTP_PORT) || 587;
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port,
          secure: port === 465,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: CONTACT_RECIPIENT,
          replyTo: submission.email,
          subject,
          text: textBody,
        });
        deliveredVia = 'smtp';
      } catch (err) {
        console.error('SMTP delivery failed, attempting fallback:', err);
      }
    }

    // 2. Fallback relay via FormSubmit AJAX endpoint when SMTP is not configured
    if (deliveredVia === 'mailto_fallback') {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const relayResponse = await fetch(`https://formsubmit.co/ajax/${CONTACT_RECIPIENT}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: submission.name,
            email: submission.email,
            organization: submission.organization || 'No especificado',
            message: submission.message,
            _subject: subject,
            _replyto: submission.email,
            _captcha: 'false',
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (relayResponse.ok) {
          const relayData = await relayResponse.json().catch(() => null);
          if (relayData?.success === 'true' || relayData?.success === true) {
            deliveredVia = 'formsubmit';
          }
        }
      } catch (err) {
        console.error('FormSubmit relay unavailable, returning mailto fallback:', err);
      }
    }

    const mailtoUrl = `mailto:${CONTACT_RECIPIENT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(textBody)}`;

    res.status(201).json({
      ok: true,
      id: submission.id,
      recipient: CONTACT_RECIPIENT,
      deliveredVia,
      mailtoUrl,
      message: `Tu mensaje ha sido preparado para ${CONTACT_RECIPIENT}.`,
    });
  });

  // --- VITE / STATIC SERVING ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
