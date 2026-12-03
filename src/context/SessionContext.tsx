import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  FacilitatorInfo,
  ParticipantInfo,
  SessionSnapshot,
} from '../shared/principles';

const STORAGE_KEYS = {
  sessionId: 'retro_session_id',
  facilitatorId: 'retro_facilitator_id',
  participantId: 'retro_participant_id',
};

interface SessionContextValue {
  snapshot: SessionSnapshot | null;
  isLoading: boolean;
  isConnected: boolean;
  localFacilitatorId: string | null;
  localParticipantId: string | null;
  isCurrentUserFacilitator: boolean;
  currentParticipant: ParticipantInfo | null;
  startFacilitatorSession: (name: string, sessionName: string) => Promise<FacilitatorInfo>;
  joinAsParticipant: (name: string) => Promise<ParticipantInfo>;
  leaveAsParticipant: () => Promise<void>;
  confirmParticipantContinuation: () => Promise<void>;
  updateParticipantOrder: (order: number[]) => Promise<void>;
  publishResults: (excludedParticipantIds?: string[]) => Promise<void>;
  endSession: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<SessionSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);

  const [localFacilitatorId, setLocalFacilitatorId] = useState<string | null>(() =>
    sessionStorage.getItem(STORAGE_KEYS.facilitatorId)
  );
  const [localParticipantId, setLocalParticipantId] = useState<string | null>(() =>
    sessionStorage.getItem(STORAGE_KEYS.participantId)
  );

  const prevSessionIdRef = useRef<string | null>(sessionStorage.getItem(STORAGE_KEYS.sessionId));
  const prevStatusRef = useRef<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);

  const clearLocalIdentities = useCallback((nextSessionId?: string) => {
    sessionStorage.removeItem(STORAGE_KEYS.facilitatorId);
    sessionStorage.removeItem(STORAGE_KEYS.participantId);
    if (nextSessionId) {
      sessionStorage.setItem(STORAGE_KEYS.sessionId, nextSessionId);
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.sessionId);
    }
    setLocalFacilitatorId(null);
    setLocalParticipantId(null);
  }, []);

  const applySnapshot = useCallback(
    (incoming: SessionSnapshot, eventName?: string) => {
      const storedSessionId = prevSessionIdRef.current;

      // If the server rotated to a fresh session (facilitator ended previous session), clear local identities
      if (storedSessionId && storedSessionId !== incoming.sessionId) {
        const hadIdentity =
          Boolean(sessionStorage.getItem(STORAGE_KEYS.participantId)) ||
          Boolean(sessionStorage.getItem(STORAGE_KEYS.facilitatorId));

        clearLocalIdentities(incoming.sessionId);

        if (hadIdentity && eventName === 'session:expired') {
          toast.info(
            'La sesión se cerró automáticamente por más de 1 hora y media de inactividad. Ya puedes iniciar una nueva retrospectiva.'
          );
        } else if (hadIdentity && eventName === 'session:ended') {
          toast.info('La sesión ha finalizado. Todo está listo para comenzar una nueva retrospectiva.');
        }
      } else {
        sessionStorage.setItem(STORAGE_KEYS.sessionId, incoming.sessionId);
      }

      // Notify participant when facilitator locks and publishes results
      if (
        prevStatusRef.current &&
        prevStatusRef.current !== 'results' &&
        incoming.status === 'results' &&
        Boolean(sessionStorage.getItem(STORAGE_KEYS.participantId))
      ) {
        toast.success('El facilitador publicó los resultados consolidados del equipo.');
      }

      // Validate that stored local IDs still exist in the current snapshot
      const currentFacId = sessionStorage.getItem(STORAGE_KEYS.facilitatorId);
      if (currentFacId && incoming.facilitator?.id !== currentFacId) {
        sessionStorage.removeItem(STORAGE_KEYS.facilitatorId);
        setLocalFacilitatorId(null);
      }

      const currentPartId = sessionStorage.getItem(STORAGE_KEYS.participantId);
      if (currentPartId && !incoming.participants.some((p) => p.id === currentPartId)) {
        sessionStorage.removeItem(STORAGE_KEYS.participantId);
        setLocalParticipantId(null);
      }

      prevSessionIdRef.current = incoming.sessionId;
      prevStatusRef.current = incoming.status;
      setSnapshot(incoming);
      setIsLoading(false);
    },
    [clearLocalIdentities]
  );

  const refreshSession = useCallback(async () => {
    try {
      const response = await fetch('/api/session');
      if (!response.ok) {
        throw new Error('No se pudo cargar el estado de la sesión.');
      }
      const data: SessionSnapshot = await response.json();
      applySnapshot(data);
    } catch (error) {
      console.error('Error fetching session:', error);
      setIsLoading(false);
    }
  }, [applySnapshot]);

  useEffect(() => {
    let isMounted = true;
    refreshSession();

    const connectWebSocket = () => {
      if (!isMounted) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (isMounted) setIsConnected(true);
        };

        ws.onmessage = (event) => {
          try {
            const parsed = JSON.parse(event.data);
            if (parsed.type === 'session:state' && parsed.payload) {
              applySnapshot(parsed.payload as SessionSnapshot, parsed.event);
            }
          } catch {
            // Ignore malformed socket frames
          }
        };

        ws.onclose = () => {
          if (!isMounted) return;
          setIsConnected(false);
          reconnectTimerRef.current = window.setTimeout(connectWebSocket, 2000);
        };

        ws.onerror = () => {
          ws.close();
        };
      } catch {
        if (isMounted) {
          reconnectTimerRef.current = window.setTimeout(connectWebSocket, 3000);
        }
      }
    };

    connectWebSocket();

    return () => {
      isMounted = false;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      wsRef.current?.close();
    };
  }, [applySnapshot, refreshSession]);

  const startFacilitatorSession = useCallback(
    async (name: string, sessionName: string): Promise<FacilitatorInfo> => {
      const response = await fetch('/api/session/facilitator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          sessionName,
          facilitatorId: localFacilitatorId ?? undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.snapshot) {
          applySnapshot(data.snapshot);
        }
        throw new Error(data.error || 'No fue posible iniciar sesión como facilitador.');
      }

      sessionStorage.setItem(STORAGE_KEYS.facilitatorId, data.facilitator.id);
      sessionStorage.setItem(STORAGE_KEYS.sessionId, data.snapshot.sessionId);
      setLocalFacilitatorId(data.facilitator.id);
      applySnapshot(data.snapshot);
      return data.facilitator;
    },
    [applySnapshot, localFacilitatorId]
  );

  const joinAsParticipant = useCallback(
    async (name: string): Promise<ParticipantInfo> => {
      const response = await fetch('/api/session/participants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No fue posible unirte a la sesión.');
      }

      sessionStorage.setItem(STORAGE_KEYS.participantId, data.participant.id);
      sessionStorage.setItem(STORAGE_KEYS.sessionId, data.snapshot.sessionId);
      setLocalParticipantId(data.participant.id);
      applySnapshot(data.snapshot);
      return data.participant;
    },
    [applySnapshot]
  );

  const leaveAsParticipant = useCallback(async (): Promise<void> => {
    if (!localParticipantId) return;

    const response = await fetch(`/api/session/participants/${localParticipantId}`, {
      method: 'DELETE',
    });

    const data = await response.json();
    if (!response.ok) {
      if (data.snapshot) {
        applySnapshot(data.snapshot);
      }
      throw new Error(data.error || 'No fue posible salir de la sala.');
    }

    sessionStorage.removeItem(STORAGE_KEYS.participantId);
    setLocalParticipantId(null);
    if (data.snapshot) {
      applySnapshot(data.snapshot);
    }
  }, [applySnapshot, localParticipantId]);

  const confirmParticipantContinuation = useCallback(async (): Promise<void> => {
    if (!localParticipantId) return;

    const response = await fetch(`/api/session/participants/${localParticipantId}/confirm`, {
      method: 'POST',
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'No fue posible confirmar tu continuidad en la sesión.');
    }

    if (data.snapshot) {
      applySnapshot(data.snapshot);
    }
  }, [applySnapshot, localParticipantId]);

  const updateParticipantOrder = useCallback(
    async (order: number[]): Promise<void> => {
      if (!localParticipantId) {
        throw new Error('Debes ingresar tu nombre para participar.');
      }

      const response = await fetch(`/api/session/participants/${localParticipantId}/order`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.snapshot) {
          applySnapshot(data.snapshot);
        }
        throw new Error(data.error || 'No se pudo actualizar el orden de la torre.');
      }

      applySnapshot(data.snapshot);
    },
    [applySnapshot, localParticipantId]
  );

  const publishResults = useCallback(
    async (excludedParticipantIds: string[] = []): Promise<void> => {
      const response = await fetch('/api/session/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facilitatorId: localFacilitatorId,
          excludedParticipantIds,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudieron mostrar los resultados.');
      }

      applySnapshot(data.snapshot);
    },
    [applySnapshot, localFacilitatorId]
  );

  const endSession = useCallback(async (): Promise<void> => {
    const response = await fetch('/api/session/end', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ facilitatorId: localFacilitatorId }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'No se pudo finalizar la sesión.');
    }

    clearLocalIdentities(data.snapshot.sessionId);
    applySnapshot(data.snapshot);
  }, [applySnapshot, clearLocalIdentities, localFacilitatorId]);

  const isCurrentUserFacilitator = Boolean(
    localFacilitatorId && snapshot?.facilitator?.id === localFacilitatorId
  );

  const currentParticipant = useMemo(() => {
    if (!localParticipantId || !snapshot) return null;
    return snapshot.participants.find((p) => p.id === localParticipantId) ?? null;
  }, [localParticipantId, snapshot]);

  const value = useMemo<SessionContextValue>(
    () => ({
      snapshot,
      isLoading,
      isConnected,
      localFacilitatorId,
      localParticipantId,
      isCurrentUserFacilitator,
      currentParticipant,
      startFacilitatorSession,
      joinAsParticipant,
      leaveAsParticipant,
      confirmParticipantContinuation,
      updateParticipantOrder,
      publishResults,
      endSession,
      refreshSession,
    }),
    [
      snapshot,
      isLoading,
      isConnected,
      localFacilitatorId,
      localParticipantId,
      isCurrentUserFacilitator,
      currentParticipant,
      startFacilitatorSession,
      joinAsParticipant,
      leaveAsParticipant,
      confirmParticipantContinuation,
      updateParticipantOrder,
      publishResults,
      endSession,
      refreshSession,
    ]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return ctx;
}
