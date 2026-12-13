import { useCallback, useEffect, useMemo, useState } from 'react';
import { Equipo, Jugador, LimitePuntos, Mano, Partida } from '../types/domino';

const STORAGE_KEY = 'domino_parejas_db_v1';

interface DominoDbState {
  jugadores: Jugador[];
  partidas: Partida[];
  manos: Mano[];
}

const JUGADORES_INICIALES: Jugador[] = [
  { id: 'jug-1', nombre: 'Carlos', creadoEn: 1700000001000 },
  { id: 'jug-2', nombre: 'Mateo', creadoEn: 1700000002000 },
  { id: 'jug-3', nombre: 'Sofía', creadoEn: 1700000003000 },
  { id: 'jug-4', nombre: 'Valeria', creadoEn: 1700000004000 },
  { id: 'jug-5', nombre: 'Andrés', creadoEn: 1700000005000 },
  { id: 'jug-6', nombre: 'Lucía', creadoEn: 1700000006000 },
];

function cargarEstadoInicial(): DominoDbState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { jugadores: JUGADORES_INICIALES, partidas: [], manos: [] };
    }
    const parsed = JSON.parse(raw) as Partial<DominoDbState>;
    return {
      jugadores: Array.isArray(parsed.jugadores) ? parsed.jugadores : JUGADORES_INICIALES,
      partidas: Array.isArray(parsed.partidas) ? parsed.partidas : [],
      manos: Array.isArray(parsed.manos) ? parsed.manos : [],
    };
  } catch {
    return { jugadores: JUGADORES_INICIALES, partidas: [], manos: [] };
  }
}

function generarId(prefijo: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefijo}-${crypto.randomUUID()}`;
  }
  return `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function obtenerOrdenMesa(partida: Partida, jugadores: Jugador[]): Jugador[] {
  const mapa = new Map(jugadores.map((j) => [j.id, j]));
  const ordenIds = [
    partida.equipoAJugador1Id,
    partida.equipoBJugador1Id,
    partida.equipoAJugador2Id,
    partida.equipoBJugador2Id,
  ];
  return ordenIds
    .map((id) => mapa.get(id))
    .filter((j): j is Jugador => Boolean(j));
}

export function calcularSalidorActual(
  partida: Partida,
  jugadores: Jugador[],
  manosJugadas: number
): Jugador | null {
  const mesa = obtenerOrdenMesa(partida, jugadores);
  if (mesa.length === 0) return null;
  const idxInicial = Math.max(
    0,
    mesa.findIndex((j) => j.id === partida.primerSalidorId)
  );
  return mesa[(idxInicial + manosJugadas) % mesa.length];
}

export function useDominoStore() {
  const [db, setDb] = useState<DominoDbState>(cargarEstadoInicial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignorar errores de cuota de almacenamiento
    }
  }, [db]);

  const jugadoresOrdenados = useMemo(
    () => [...db.jugadores].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })),
    [db.jugadores]
  );

  const partidaActiva = useMemo(
    () =>
      [...db.partidas]
        .filter((p) => !p.finalizada)
        .sort((a, b) => b.fechaCreacion - a.fechaCreacion)[0] ?? null,
    [db.partidas]
  );

  const historialPartidas = useMemo(
    () =>
      [...db.partidas]
        .filter((p) => p.finalizada)
        .sort((a, b) => b.fechaCreacion - a.fechaCreacion),
    [db.partidas]
  );

  const crearJugador = useCallback((nombre: string): { ok: boolean; error?: string } => {
    const limpio = nombre.trim();
    if (!limpio) {
      return { ok: false, error: 'Escribe un nombre válido.' };
    }
    let duplicado = false;
    setDb((prev) => {
      if (prev.jugadores.some((j) => j.nombre.toLowerCase() === limpio.toLowerCase())) {
        duplicado = true;
        return prev;
      }
      const nuevo: Jugador = {
        id: generarId('jug'),
        nombre: limpio,
        creadoEn: Date.now(),
      };
      return { ...prev, jugadores: [...prev.jugadores, nuevo] };
    });
    if (duplicado) {
      return { ok: false, error: 'Ya existe un jugador con ese nombre.' };
    }
    return { ok: true };
  }, []);

  const editarJugador = useCallback((id: string, nuevoNombre: string): { ok: boolean; error?: string } => {
    const limpio = nuevoNombre.trim();
    if (!limpio) {
      return { ok: false, error: 'El nombre no puede estar vacío.' };
    }
    let duplicado = false;
    setDb((prev) => {
      if (prev.jugadores.some((j) => j.id !== id && j.nombre.toLowerCase() === limpio.toLowerCase())) {
        duplicado = true;
        return prev;
      }
      return {
        ...prev,
        jugadores: prev.jugadores.map((j) => (j.id === id ? { ...j, nombre: limpio } : j)),
      };
    });
    if (duplicado) {
      return { ok: false, error: 'Ya existe otro jugador con ese nombre.' };
    }
    return { ok: true };
  }, []);

  const eliminarJugador = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      jugadores: prev.jugadores.filter((j) => j.id !== id),
    }));
  }, []);

  const crearPartida = useCallback(
    (
      equipoA: [Jugador, Jugador],
      equipoB: [Jugador, Jugador],
      limitePuntos: LimitePuntos,
      primerSalidorId: string
    ): string => {
      const id = generarId('par');
      const nuevaPartida: Partida = {
        id,
        fechaCreacion: Date.now(),
        limitePuntos,
        equipoAJugador1Id: equipoA[0].id,
        equipoAJugador2Id: equipoA[1].id,
        equipoBJugador1Id: equipoB[0].id,
        equipoBJugador2Id: equipoB[1].id,
        equipoANombre: `${equipoA[0].nombre} y ${equipoA[1].nombre}`,
        equipoBNombre: `${equipoB[0].nombre} y ${equipoB[1].nombre}`,
        primerSalidorId,
        puntosEquipoA: 0,
        puntosEquipoB: 0,
        finalizada: false,
        equipoGanador: null,
      };
      setDb((prev) => ({
        ...prev,
        partidas: [nuevaPartida, ...prev.partidas],
      }));
      return id;
    },
    []
  );

  const registrarMano = useCallback(
    (partidaId: string, equipoGanador: Equipo, puntos: number): { finalizada: boolean } => {
      let seFinalizo = false;
      setDb((prev) => {
        const partida = prev.partidas.find((p) => p.id === partidaId);
        if (!partida || partida.finalizada) return prev;

        const manosPartida = prev.manos
          .filter((m) => m.partidaId === partidaId)
          .sort((a, b) => a.numeroMano - b.numeroMano);

        const salidor = calcularSalidorActual(partida, prev.jugadores, manosPartida.length);
        const nuevaMano: Mano = {
          id: generarId('mano'),
          partidaId,
          numeroMano: manosPartida.length + 1,
          salidorId: salidor?.id ?? partida.primerSalidorId,
          salidorNombre: salidor?.nombre ?? 'Jugador',
          equipoGanador,
          puntos,
          registradaEn: Date.now(),
        };

        const totalA = partida.puntosEquipoA + (equipoGanador === Equipo.EQUIPO_A ? puntos : 0);
        const totalB = partida.puntosEquipoB + (equipoGanador === Equipo.EQUIPO_B ? puntos : 0);
        const alcanzoLimite = totalA >= partida.limitePuntos || totalB >= partida.limitePuntos;
        seFinalizo = alcanzoLimite;

        let ganadorFinal: Equipo | null = null;
        if (alcanzoLimite) {
          if (totalA > totalB) ganadorFinal = Equipo.EQUIPO_A;
          else if (totalB > totalA) ganadorFinal = Equipo.EQUIPO_B;
          else ganadorFinal = equipoGanador;
        }

        return {
          ...prev,
          manos: [...prev.manos, nuevaMano],
          partidas: prev.partidas.map((p) =>
            p.id === partidaId
              ? {
                  ...p,
                  puntosEquipoA: totalA,
                  puntosEquipoB: totalB,
                  finalizada: alcanzoLimite,
                  equipoGanador: ganadorFinal,
                }
              : p
          ),
        };
      });
      return { finalizada: seFinalizo };
    },
    []
  );

  const deshacerUltimaMano = useCallback((partidaId: string) => {
    setDb((prev) => {
      const manosPartida = prev.manos
        .filter((m) => m.partidaId === partidaId)
        .sort((a, b) => a.numeroMano - b.numeroMano);
      if (manosPartida.length === 0) return prev;

      const ultima = manosPartida[manosPartida.length - 1];
      const restantes = manosPartida.slice(0, -1);

      const totalA = restantes
        .filter((m) => m.equipoGanador === Equipo.EQUIPO_A)
        .reduce((acc, m) => acc + m.puntos, 0);
      const totalB = restantes
        .filter((m) => m.equipoGanador === Equipo.EQUIPO_B)
        .reduce((acc, m) => acc + m.puntos, 0);

      return {
        ...prev,
        manos: prev.manos.filter((m) => m.id !== ultima.id),
        partidas: prev.partidas.map((p) =>
          p.id === partidaId
            ? {
                ...p,
                puntosEquipoA: totalA,
                puntosEquipoB: totalB,
                finalizada: false,
                equipoGanador: null,
              }
            : p
        ),
      };
    });
  }, []);

  const finalizarPartidaManualmente = useCallback((partidaId: string) => {
    setDb((prev) => ({
      ...prev,
      partidas: prev.partidas.map((p) => {
        if (p.id !== partidaId) return p;
        let ganador: Equipo | null = null;
        if (p.puntosEquipoA > p.puntosEquipoB) ganador = Equipo.EQUIPO_A;
        else if (p.puntosEquipoB > p.puntosEquipoA) ganador = Equipo.EQUIPO_B;
        return {
          ...p,
          finalizada: true,
          equipoGanador: ganador,
        };
      }),
    }));
  }, []);

  const obtenerPartida = useCallback(
    (partidaId: string): Partida | null => db.partidas.find((p) => p.id === partidaId) ?? null,
    [db.partidas]
  );

  const obtenerManos = useCallback(
    (partidaId: string): Mano[] =>
      db.manos
        .filter((m) => m.partidaId === partidaId)
        .sort((a, b) => a.numeroMano - b.numeroMano),
    [db.manos]
  );

  return {
    jugadores: jugadoresOrdenados,
    partidaActiva,
    historialPartidas,
    crearJugador,
    editarJugador,
    eliminarJugador,
    crearPartida,
    registrarMano,
    deshacerUltimaMano,
    finalizarPartidaManualmente,
    obtenerPartida,
    obtenerManos,
  };
}
