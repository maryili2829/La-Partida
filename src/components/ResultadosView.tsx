import { ArrowLeft, Home, Trophy } from 'lucide-react';
import { Equipo, Mano, Partida } from '../types/domino';

interface ResultadosViewProps {
  partida: Partida;
  manos: Mano[];
  desdeHistorial: boolean;
  onVolver: () => void;
}

function formatearFecha(ts: number): string {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(ts));
}

export function ResultadosView({
  partida,
  manos,
  desdeHistorial,
  onVolver,
}: ResultadosViewProps) {
  const ganadorTitulo =
    partida.equipoGanador === Equipo.EQUIPO_A
      ? `Ganó el Equipo A · ${partida.equipoANombre}`
      : partida.equipoGanador === Equipo.EQUIPO_B
      ? `Ganó el Equipo B · ${partida.equipoBNombre}`
      : 'Partida empatada';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#52525B]">
            {formatearFecha(partida.fechaCreacion)} · Meta {partida.limitePuntos} pts
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18181B]">
            {desdeHistorial ? 'Detalle de partida' : 'Resultados finales'}
          </h1>
        </div>

        <button
          type="button"
          onClick={onVolver}
          className="min-h-[48px] px-5 rounded-2xl bg-[#EFEDE8] text-[#18181B] font-bold text-sm flex items-center gap-2 hover:bg-[#E5E2DA] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {desdeHistorial ? <ArrowLeft className="w-4 h-4" /> : <Home className="w-4 h-4" />}
          <span>{desdeHistorial ? 'Volver al historial' : 'Volver al inicio'}</span>
        </button>
      </div>

      {/* Tarjeta ganadora */}
      <div
        className={`rounded-3xl p-6 sm:p-8 border ${
          partida.equipoGanador === Equipo.EQUIPO_B
            ? 'bg-[#DBEAFE] border-[#BFDBFE]'
            : 'bg-[#D6EFE2] border-[#B5DFCA]'
        }`}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-white/80 flex items-center justify-center shrink-0">
            <Trophy
              className={`w-6 h-6 ${
                partida.equipoGanador === Equipo.EQUIPO_B ? 'text-[#1E40AF]' : 'text-[#0F5E3B]'
              }`}
            />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#18181B]">{ganadorTitulo}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white/85 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0F5E3B]">Equipo A</p>
              <p className="text-base font-bold text-[#18181B] truncate">{partida.equipoANombre}</p>
            </div>
            <span className="text-3xl font-extrabold font-mono tabular-nums text-[#0F5E3B]">
              {partida.puntosEquipoA}
            </span>
          </div>

          <div className="bg-white/85 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#1E40AF]">Equipo B</p>
              <p className="text-base font-bold text-[#18181B] truncate">{partida.equipoBNombre}</p>
            </div>
            <span className="text-3xl font-extrabold font-mono tabular-nums text-[#1E40AF]">
              {partida.puntosEquipoB}
            </span>
          </div>
        </div>
      </div>

      {/* Tabla desglose de manos */}
      <div className="bg-white border border-[#E2DFD7] rounded-3xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFEDE8] flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#18181B]">Desglose de manos</h3>
          <span className="text-sm font-mono tabular-nums text-[#52525B]">
            {manos.length} {manos.length === 1 ? 'mano' : 'manos'}
          </span>
        </div>

        {manos.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#71717A]">
            Esta partida finalizó sin manos registradas.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8F7F4] text-xs font-bold text-[#52525B] border-b border-[#E2DFD7]">
                  <th className="py-3.5 px-5">Mano</th>
                  <th className="py-3.5 px-5">Salidor</th>
                  <th className="py-3.5 px-5">Equipo ganador</th>
                  <th className="py-3.5 px-5 text-right">Puntos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEDE8] text-sm sm:text-base">
                {manos.map((mano) => (
                  <tr key={mano.id} className="hover:bg-[#F8F7F4]/60">
                    <td className="py-3.5 px-5 font-mono font-bold tabular-nums text-[#18181B]">
                      #{mano.numeroMano}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-[#18181B]">
                      {mano.salidorNombre}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`font-semibold ${
                          mano.equipoGanador === Equipo.EQUIPO_A
                            ? 'text-[#0F5E3B]'
                            : 'text-[#1E40AF]'
                        }`}
                      >
                        {mano.equipoGanador === Equipo.EQUIPO_A ? 'Equipo A' : 'Equipo B'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono font-extrabold tabular-nums text-[#18181B]">
                      +{mano.puntos}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!desdeHistorial && (
        <button
          type="button"
          onClick={onVolver}
          className="w-full min-h-[58px] rounded-2xl bg-[#0F5E3B] text-white font-bold text-lg flex items-center justify-center gap-2 hover:bg-[#0B4A2E] active:scale-[0.99] transition-all cursor-pointer"
        >
          <Home className="w-5 h-5" />
          <span>Volver al inicio</span>
        </button>
      )}
    </div>
  );
}
