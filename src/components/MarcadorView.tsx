import { FormEvent, useState } from 'react';
import { Check, Flag, RotateCcw } from 'lucide-react';
import { calcularSalidorActual } from '../store/dominoStore';
import { Equipo, Jugador, Mano, Partida } from '../types/domino';

interface MarcadorViewProps {
  partida: Partida;
  manos: Mano[];
  jugadores: Jugador[];
  onRegistrarMano: (equipoGanador: Equipo, puntos: number) => void;
  onDeshacerUltimaMano: () => void;
  onFinalizarManual: () => void;
}

const ATAJOS_PUNTOS = [5, 10, 15, 20, 30];

export function MarcadorView({
  partida,
  manos,
  jugadores,
  onRegistrarMano,
  onDeshacerUltimaMano,
  onFinalizarManual,
}: MarcadorViewProps) {
  const [equipoSeleccionado, setEquipoSeleccionado] = useState<Equipo>(Equipo.EQUIPO_A);
  const [puntosTexto, setPuntosTexto] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmandoFin, setConfirmandoFin] = useState(false);

  const numeroManoActual = manos.length + 1;
  const salidorActual = calcularSalidorActual(partida, jugadores, manos.length);
  const progresoA = Math.min(100, Math.round((partida.puntosEquipoA / partida.limitePuntos) * 100));
  const progresoB = Math.min(100, Math.round((partida.puntosEquipoB / partida.limitePuntos) * 100));

  const manejarRegistrar = (e: FormEvent) => {
    e.preventDefault();
    const puntos = Number.parseInt(puntosTexto, 10);
    if (!Number.isInteger(puntos) || puntos <= 0) {
      setError('Ingresa una cantidad entera de puntos mayor a 0.');
      return;
    }
    setError(null);
    setPuntosTexto('');
    onRegistrarMano(equipoSeleccionado, puntos);
  };

  const sumarAtajo = (cantidad: number) => {
    setError(null);
    const actual = Number.parseInt(puntosTexto, 10);
    const base = Number.isFinite(actual) && actual > 0 ? actual : 0;
    setPuntosTexto(String(base + cantidad));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#52525B]">
            Marcador en vivo · Meta {partida.limitePuntos} puntos
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18181B]">
            Mano #{numeroManoActual}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setConfirmandoFin(true)}
          className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#EFEDE8] text-[#18181B] font-semibold text-sm flex items-center gap-2 hover:bg-[#E5E2DA] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Flag className="w-4 h-4" />
          <span>Finalizar partida</span>
        </button>
      </div>

      {/* Tarjetas de puntuación */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#D6EFE2] border border-[#B5DFCA] rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-[#06331F]">
              <span>Equipo A</span>
              <span className="font-mono tabular-nums">
                {partida.puntosEquipoA} / {partida.limitePuntos}
              </span>
            </div>
            <p className="text-base font-bold text-[#06331F] truncate">{partida.equipoANombre}</p>
          </div>
          <p className="text-5xl sm:text-6xl font-extrabold font-mono tabular-nums text-[#0F5E3B] my-4">
            {partida.puntosEquipoA}
          </p>
          <div className="w-full h-2.5 rounded-full bg-white/60 overflow-hidden">
            <div
              className="h-full bg-[#0F5E3B] transition-all duration-200"
              style={{ width: `${progresoA}%` }}
            />
          </div>
        </div>

        <div className="bg-[#DBEAFE] border border-[#BFDBFE] rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-[#1E3A8A]">
              <span>Equipo B</span>
              <span className="font-mono tabular-nums">
                {partida.puntosEquipoB} / {partida.limitePuntos}
              </span>
            </div>
            <p className="text-base font-bold text-[#1E3A8A] truncate">{partida.equipoBNombre}</p>
          </div>
          <p className="text-5xl sm:text-6xl font-extrabold font-mono tabular-nums text-[#1E40AF] my-4">
            {partida.puntosEquipoB}
          </p>
          <div className="w-full h-2.5 rounded-full bg-white/60 overflow-hidden">
            <div
              className="h-full bg-[#1E40AF] transition-all duration-200"
              style={{ width: `${progresoB}%` }}
            />
          </div>
        </div>
      </div>

      {/* Información de mano y salidor + Formulario */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={manejarRegistrar}
          className="lg:col-span-7 bg-white border border-[#E2DFD7] rounded-3xl p-5 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EFEDE8]">
            <div>
              <p className="text-xs font-medium text-[#52525B]">Turno de salida</p>
              <p className="text-xl font-extrabold text-[#18181B]">
                Sale: <span className="text-[#0F5E3B]">{salidorActual?.nombre ?? 'Jugador'}</span>
              </p>
            </div>
            <span className="text-sm font-mono font-bold text-[#52525B] tabular-nums">
              Mano #{numeroManoActual}
            </span>
          </div>

          <div className="space-y-2.5">
            <label className="block text-sm font-bold text-[#18181B]">
              ¿Qué equipo ganó la mano?
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setEquipoSeleccionado(Equipo.EQUIPO_A)}
                className={`min-h-[64px] px-4 py-3 rounded-2xl font-bold text-base transition-all cursor-pointer flex flex-col items-center justify-center ${
                  equipoSeleccionado === Equipo.EQUIPO_A
                    ? 'bg-[#0F5E3B] text-white shadow-sm'
                    : 'bg-[#EFEDE8] text-[#18181B] hover:bg-[#D6EFE2]'
                }`}
              >
                <span>Equipo A</span>
                <span className="text-xs font-normal opacity-90 truncate max-w-full">
                  {partida.equipoANombre}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setEquipoSeleccionado(Equipo.EQUIPO_B)}
                className={`min-h-[64px] px-4 py-3 rounded-2xl font-bold text-base transition-all cursor-pointer flex flex-col items-center justify-center ${
                  equipoSeleccionado === Equipo.EQUIPO_B
                    ? 'bg-[#1E40AF] text-white shadow-sm'
                    : 'bg-[#EFEDE8] text-[#18181B] hover:bg-[#DBEAFE]'
                }`}
              >
                <span>Equipo B</span>
                <span className="text-xs font-normal opacity-90 truncate max-w-full">
                  {partida.equipoBNombre}
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <label htmlFor="puntos-mano" className="block text-sm font-bold text-[#18181B]">
              Puntos obtenidos
            </label>
            <input
              id="puntos-mano"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={puntosTexto}
              onChange={(e) => {
                const limpio = e.target.value.replace(/[^0-9]/g, '');
                setPuntosTexto(limpio);
                if (error) setError(null);
              }}
              placeholder="Ej. 24"
              className="w-full min-h-[60px] px-5 rounded-2xl bg-[#F8F7F4] border border-[#E2DFD7] text-2xl font-mono font-bold tabular-nums text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#0F5E3B]"
            />

            <div className="flex flex-wrap gap-2 pt-1">
              {ATAJOS_PUNTOS.map((pts) => (
                <button
                  key={pts}
                  type="button"
                  onClick={() => sumarAtajo(pts)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#EFEDE8] text-[#18181B] font-mono font-semibold text-sm hover:bg-[#E5E2DA] active:scale-[0.97] transition-all cursor-pointer tabular-nums"
                >
                  +{pts}
                </button>
              ))}
              {puntosTexto && (
                <button
                  type="button"
                  onClick={() => setPuntosTexto('')}
                  className="min-h-[44px] px-4 rounded-xl text-sm font-semibold text-[#52525B] hover:bg-[#EFEDE8] cursor-pointer"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>

          {error && <p className="text-sm font-semibold text-[#B91C1C]">{error}</p>}

          <div className="space-y-3 pt-1">
            <button
              type="submit"
              className="w-full min-h-[60px] px-6 rounded-2xl bg-[#0F5E3B] text-white font-bold text-lg flex items-center justify-center gap-2 hover:bg-[#0B4A2E] active:scale-[0.99] transition-all cursor-pointer"
            >
              <Check className="w-5 h-5" />
              <span>Registrar mano</span>
            </button>

            <button
              type="button"
              onClick={onDeshacerUltimaMano}
              disabled={manos.length === 0}
              className="w-full min-h-[52px] px-5 rounded-2xl border border-[#E2DFD7] bg-white text-[#18181B] font-semibold text-base flex items-center justify-center gap-2 hover:bg-[#F8F7F4] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Deshacer última mano</span>
            </button>
          </div>
        </form>

        {/* Registro rápido de manos jugadas */}
        <div className="lg:col-span-5 bg-white border border-[#E2DFD7] rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#EFEDE8]">
            <h2 className="text-lg font-bold text-[#18181B]">Manos de esta partida</h2>
            <span className="text-sm font-mono tabular-nums text-[#52525B]">{manos.length}</span>
          </div>

          {manos.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#71717A]">
              Todavía no se ha registrado ninguna mano.
            </p>
          ) : (
            <div className="divide-y divide-[#EFEDE8] max-h-[380px] overflow-y-auto">
              {[...manos].reverse().map((mano) => (
                <div key={mano.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#18181B]">
                      Mano #{mano.numeroMano} ·{' '}
                      <span
                        className={
                          mano.equipoGanador === Equipo.EQUIPO_A
                            ? 'text-[#0F5E3B]'
                            : 'text-[#1E40AF]'
                        }
                      >
                        {mano.equipoGanador === Equipo.EQUIPO_A ? 'Equipo A' : 'Equipo B'}
                      </span>
                    </p>
                    <p className="text-xs text-[#52525B]">Salió {mano.salidorNombre}</p>
                  </div>
                  <span className="text-lg font-extrabold font-mono tabular-nums text-[#18181B] shrink-0">
                    +{mano.puntos}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {confirmandoFin && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-5 border border-[#E2DFD7]">
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-[#18181B]">¿Finalizar partida ahora?</h2>
              <p className="text-sm text-[#52525B]">
                La partida se cerrará con el marcador actual ({partida.puntosEquipoA} —{' '}
                {partida.puntosEquipoB}) y se guardará en el historial.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmandoFin(false)}
                className="flex-1 min-h-[50px] rounded-2xl bg-[#EFEDE8] text-[#18181B] font-semibold cursor-pointer"
              >
                Seguir jugando
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmandoFin(false);
                  onFinalizarManual();
                }}
                className="flex-1 min-h-[50px] rounded-2xl bg-[#0F5E3B] text-white font-bold cursor-pointer"
              >
                Finalizar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
