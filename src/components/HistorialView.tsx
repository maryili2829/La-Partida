import { ArrowRight } from 'lucide-react';
import { Equipo, Partida } from '../types/domino';

interface HistorialViewProps {
  partidas: Partida[];
  onAbrirDetalle: (partidaId: string) => void;
  onNuevaPartida: () => void;
}

function formatearFecha(ts: number): string {
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function HistorialView({
  partidas,
  onAbrirDetalle,
  onNuevaPartida,
}: HistorialViewProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18181B]">Historial de partidas</h1>
        <p className="text-sm sm:text-base text-[#52525B]">
          Toca cualquier partida finalizada para consultar el desglose completo mano a mano.
        </p>
      </div>

      {partidas.length === 0 ? (
        <div className="bg-white border border-[#E2DFD7] rounded-3xl p-10 text-center space-y-4">
          <p className="text-lg font-bold text-[#18181B]">No hay partidas finalizadas</p>
          <p className="text-sm text-[#52525B] max-w-md mx-auto">
            Cuando completes una partida de dominó, aparecerá aquí con su fecha, parejas y marcador final.
          </p>
          <button
            type="button"
            onClick={onNuevaPartida}
            className="min-h-[52px] px-6 rounded-2xl bg-[#0F5E3B] text-white font-bold text-base hover:bg-[#0B4A2E] cursor-pointer"
          >
            Jugar primera partida
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {partidas.map((partida) => {
            const ganoA = partida.equipoGanador === Equipo.EQUIPO_A;
            const ganoB = partida.equipoGanador === Equipo.EQUIPO_B;
            return (
              <button
                key={partida.id}
                type="button"
                onClick={() => onAbrirDetalle(partida.id)}
                className="w-full bg-white border border-[#E2DFD7] hover:border-[#0F5E3B] rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left transition-colors cursor-pointer"
              >
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs text-[#71717A]">
                    {formatearFecha(partida.fechaCreacion)} · Meta {partida.limitePuntos} pts
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base sm:text-lg font-bold">
                    <span className={ganoA ? 'text-[#0F5E3B]' : 'text-[#18181B]'}>
                      {partida.equipoANombre}
                    </span>
                    <span className="text-sm font-normal text-[#71717A]">vs</span>
                    <span className={ganoB ? 'text-[#1E40AF]' : 'text-[#18181B]'}>
                      {partida.equipoBNombre}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <span className="text-2xl font-extrabold font-mono tabular-nums text-[#18181B]">
                    {partida.puntosEquipoA} — {partida.puntosEquipoB}
                  </span>
                  <ArrowRight className="w-5 h-5 text-[#52525B]" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
