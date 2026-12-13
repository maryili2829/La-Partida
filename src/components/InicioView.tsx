import { ArrowRight, Code2, History, Play, Users } from 'lucide-react';
import { Equipo, Jugador, Partida } from '../types/domino';

interface InicioViewProps {
  jugadores: Jugador[];
  partidaActiva: Partida | null;
  historialPartidas: Partida[];
  onNuevaPartida: () => void;
  onContinuarPartida: (partidaId: string) => void;
  onIrAJugadores: () => void;
  onIrAHistorial: () => void;
  onAbrirDetallePartida: (partidaId: string) => void;
  onVerCodigoAndroid: () => void;
}

function formatearFechaCorta(ts: number): string {
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function InicioView({
  jugadores,
  partidaActiva,
  historialPartidas,
  onNuevaPartida,
  onContinuarPartida,
  onIrAJugadores,
  onIrAHistorial,
  onAbrirDetallePartida,
  onVerCodigoAndroid,
}: InicioViewProps) {
  const ultimasPartidas = historialPartidas.slice(0, 3);

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E2DFD7] rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <p className="text-sm font-medium text-[#0F5E3B]">
              Dominó en parejas · 4 jugadores · 2 equipos
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#18181B] text-balance">
              Anota cada mano sin perder el ritmo de la mesa
            </h1>
            <p className="text-base text-[#52525B] max-w-xl leading-relaxed">
              Arma las parejas desde tu lista de jugadores, elige la meta de puntos y lleva el control del salidor y el marcador en tiempo real.
            </p>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onNuevaPartida}
              className="min-h-[56px] px-7 py-3.5 rounded-2xl bg-[#0F5E3B] text-white font-bold text-base flex items-center justify-center gap-2.5 hover:bg-[#0B4A2E] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Nueva partida</span>
            </button>

            <button
              type="button"
              onClick={onIrAJugadores}
              className="min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#EFEDE8] text-[#18181B] font-semibold text-base flex items-center justify-center gap-2.5 hover:bg-[#E5E2DA] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Users className="w-5 h-5" />
              <span>Jugadores ({jugadores.length})</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4">
          {partidaActiva ? (
            <div className="flex-1 bg-[#D6EFE2] border border-[#B5DFCA] rounded-3xl p-6 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#06331F]">
                  <span>Partida en curso</span>
                  <span className="font-mono tabular-nums">Meta {partidaActiva.limitePuntos} pts</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="bg-white/85 rounded-2xl p-4">
                    <p className="text-xs font-medium text-[#52525B] truncate">{partidaActiva.equipoANombre}</p>
                    <p className="text-3xl font-extrabold font-mono tabular-nums text-[#0F5E3B] mt-1">
                      {partidaActiva.puntosEquipoA}
                    </p>
                  </div>
                  <div className="bg-white/85 rounded-2xl p-4">
                    <p className="text-xs font-medium text-[#52525B] truncate">{partidaActiva.equipoBNombre}</p>
                    <p className="text-3xl font-extrabold font-mono tabular-nums text-[#1E40AF] mt-1">
                      {partidaActiva.puntosEquipoB}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onContinuarPartida(partidaActiva.id)}
                className="mt-5 w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#06331F] text-white font-bold text-base flex items-center justify-center gap-2 hover:bg-[#09472B] active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>Reanudar marcador</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex-1 bg-white border border-[#E2DFD7] rounded-3xl p-6 flex flex-col justify-between">
              <div className="space-y-2">
                <h2 className="text-lg font-bold text-[#18181B]">Mesa lista</h2>
                <p className="text-sm text-[#52525B] leading-relaxed">
                  No hay una partida activa ahora mismo. Toca «Nueva partida» para formar las parejas y elegir quién sale en la primera mano.
                </p>
              </div>
              <div className="pt-4 border-t border-[#EFEDE8] flex items-center justify-between text-sm text-[#52525B]">
                <span>Modalidades disponibles</span>
                <span className="font-mono font-semibold text-[#18181B] tabular-nums">50 · 75 · 100 · 200</span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onVerCodigoAndroid}
            className="w-full min-h-[56px] bg-white border border-[#E2DFD7] hover:border-[#C9C4B8] rounded-2xl px-5 py-3.5 flex items-center justify-between text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#EFEDE8] flex items-center justify-center shrink-0">
                <Code2 className="w-5 h-5 text-[#18181B]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#18181B] truncate">Proyecto nativo Android (Kotlin)</p>
                <p className="text-xs text-[#52525B] truncate">Jetpack Compose · Room · MVVM · Material 3</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#52525B] shrink-0" />
          </button>
        </div>
      </section>

      <section className="bg-white border border-[#E2DFD7] rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#18181B]">Partidas recientes</h2>
            <p className="text-sm text-[#52525B]">
              {historialPartidas.length === 0
                ? 'Las partidas completadas aparecerán aquí'
                : `${historialPartidas.length} ${historialPartidas.length === 1 ? 'partida registrada' : 'partidas registradas'}`}
            </p>
          </div>
          {historialPartidas.length > 0 && (
            <button
              type="button"
              onClick={onIrAHistorial}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold text-[#0F5E3B] hover:bg-[#D6EFE2]/50 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <History className="w-4 h-4" />
              <span>Ver historial</span>
            </button>
          )}
        </div>

        {ultimasPartidas.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-[#E2DFD7] rounded-2xl">
            <p className="text-base font-medium text-[#52525B]">Aún no has finalizado ninguna partida.</p>
            <p className="text-sm text-[#71717A] mt-1">
              Al alcanzar la meta de puntos o finalizar manualmente, el desglose completo quedará guardado.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EFEDE8]">
            {ultimasPartidas.map((partida) => {
              const ganoA = partida.equipoGanador === Equipo.EQUIPO_A;
              const ganoB = partida.equipoGanador === Equipo.EQUIPO_B;
              return (
                <button
                  key={partida.id}
                  type="button"
                  onClick={() => onAbrirDetallePartida(partida.id)}
                  className="w-full py-4 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-[#F8F7F4] rounded-xl transition-colors cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs text-[#71717A]">
                      {formatearFechaCorta(partida.fechaCreacion)} · Meta {partida.limitePuntos} pts
                    </p>
                    <p className="text-base font-bold text-[#18181B] truncate">
                      <span className={ganoA ? 'text-[#0F5E3B]' : ''}>{partida.equipoANombre}</span>
                      <span className="text-[#71717A] font-normal mx-2">vs</span>
                      <span className={ganoB ? 'text-[#1E40AF]' : ''}>{partida.equipoBNombre}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xl font-extrabold font-mono tabular-nums text-[#18181B]">
                      {partida.puntosEquipoA} — {partida.puntosEquipoB}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#71717A]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
