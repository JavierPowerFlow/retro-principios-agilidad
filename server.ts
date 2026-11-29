import crypto from 'crypto';
import express from 'express';
import http from 'http';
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

interface InternalSessionState {
  sessionId: string;
  status: SessionStatus;
  facilitator: FacilitatorInfo | null;
  participants: Map<string, ParticipantInfo>;
  updatedAt: string;
}

function createFreshSession(): InternalSessionState {
  return {
    sessionId: crypto.randomUUID(),
    status: 'idle',
    facilitator: null,
    participants: new Map<string, ParticipantInfo>(),
    updatedAt: new Date().toISOString(),
  };
}

let session: InternalSessionState = createFreshSession();
const contactSubmissions: ContactSubmission[] = [];

function buildSnapshot(): SessionSnapshot {
  const participantsList = Array.from(session.participants.values()).sort(
    (a, b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime()
  );
  const consolidated =
    session.status === 'results' ? computeConsolidatedTower(participantsList) : [];

  return {
    sessionId: session.sessionId,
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

  wss.on('connection', (ws) => {
    ws.send(
      JSON.stringify({
        type: 'session:state',
        event: 'init',
        payload: buildSnapshot(),
      })
    );
  });

  // Periodic keep-alive ping for WebSockets
  const heartbeat = setInterval(() => {
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.ping();
      }
    }
  }, 30000);

  wss.on('close', () => {
    clearInterval(heartbeat);
  });

  // --- API ROUTES ---

  app.get('/api/session', (_req, res) => {
    res.json(buildSnapshot());
  });

  app.post('/api/session/facilitator', (req, res) => {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const facilitatorName = rawName.length >= 2 ? rawName.slice(0, 60) : 'Facilitador';
    const existingToken = typeof req.body?.facilitatorId === 'string' ? req.body.facilitatorId : '';

    // Allow the active facilitator to re-enter their own session seamlessly
    if (session.facilitator) {
      if (existingToken && session.facilitator.id === existingToken) {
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

    const facilitator: FacilitatorInfo = {
      id: crypto.randomUUID(),
      name: facilitatorName,
      joinedAt: new Date().toISOString(),
    };

    session.facilitator = facilitator;
    if (session.status === 'idle') {
      session.status = 'active';
    }
    session.updatedAt = new Date().toISOString();

    broadcastState('facilitator:joined');

    res.status(201).json({
      facilitator,
      snapshot: buildSnapshot(),
    });
  });

  app.post('/api/session/participants', (req, res) => {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (rawName.length < 2 || rawName.length > 60) {
      res.status(400).json({
        error: 'Ingresa un nombre válido de entre 2 y 60 caracteres.',
      });
      return;
    }

    const now = new Date().toISOString();
    const participant: ParticipantInfo = {
      id: crypto.randomUUID(),
      name: rawName,
      order: [...DEFAULT_PRINCIPLE_ORDER],
      hasReordered: false,
      joinedAt: now,
      updatedAt: now,
    };

    session.participants.set(participant.id, participant);
    if (session.status === 'idle') {
      session.status = 'active';
    }
    session.updatedAt = now;

    broadcastState('participant:joined');

    res.status(201).json({
      participant,
      snapshot: buildSnapshot(),
    });
  });

  app.put('/api/session/participants/:id/order', (req, res) => {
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

    const now = new Date().toISOString();
    const hasChangedFromDefault = nextOrder.some((id, idx) => id !== DEFAULT_PRINCIPLE_ORDER[idx]);

    participant.order = [...nextOrder];
    participant.hasReordered = participant.hasReordered || hasChangedFromDefault;
    participant.updatedAt = now;
    session.updatedAt = now;

    broadcastState('participant:reordered');

    res.json({
      participant,
      snapshot: buildSnapshot(),
    });
  });

  app.post('/api/session/results', (req, res) => {
    const facilitatorId = typeof req.body?.facilitatorId === 'string' ? req.body.facilitatorId : '';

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

    session.status = 'results';
    session.updatedAt = new Date().toISOString();

    broadcastState('session:results');

    res.json({
      snapshot: buildSnapshot(),
    });
  });

  app.post('/api/session/end', (req, res) => {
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

  app.post('/api/contact', (req, res) => {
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

    res.status(201).json({
      ok: true,
      id: submission.id,
      message: 'Hemos recibido tu mensaje. Nuestro equipo de agilidad se pondrá en contacto contigo pronto.',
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
