export enum Equipo {
  EQUIPO_A = 'EQUIPO_A',
  EQUIPO_B = 'EQUIPO_B',
}

export type LimitePuntos = 50 | 75 | 100 | 200;

export interface Jugador {
  id: string;
  nombre: string;
  creadoEn: number;
}

export interface Mano {
  id: string;
  partidaId: string;
  numeroMano: number;
  salidorId: string;
  salidorNombre: string;
  equipoGanador: Equipo;
  puntos: number;
  registradaEn: number;
}

export interface Partida {
  id: string;
  fechaCreacion: number;
  limitePuntos: LimitePuntos;
  equipoAJugador1Id: string;
  equipoAJugador2Id: string;
  equipoBJugador1Id: string;
  equipoBJugador2Id: string;
  equipoANombre: string;
  equipoBNombre: string;
  primerSalidorId: string;
  puntosEquipoA: number;
  puntosEquipoB: number;
  finalizada: boolean;
  equipoGanador: Equipo | null;
}

export type VistaActiva =
  | { vista: 'inicio' }
  | { vista: 'jugadores' }
  | { vista: 'nueva_partida' }
  | { vista: 'marcador'; partidaId: string }
  | { vista: 'resultados'; partidaId: string; desdeHistorial: boolean }
  | { vista: 'historial' }
  | { vista: 'codigo_android' };
