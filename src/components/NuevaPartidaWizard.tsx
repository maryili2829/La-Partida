import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Play, Plus } from 'lucide-react';
import { Jugador, LimitePuntos } from '../types/domino';

interface NuevaPartidaWizardProps {
  jugadores: Jugador[];
  onCrearJugadorRapido: (nombre: string) => { ok: boolean; error?: string };
  onIrAJugadores: () => void;
  onCancelar: () => void;
  onIniciarPartida: (
    equipoA: [Jugador, Jugador],
    equipoB: [Jugador, Jugador],
    limitePuntos: LimitePuntos,
    primerSalidorId: string
  ) => void;
}

const MODALIDADES: { valor: LimitePuntos; titulo: string; detalle: string }[] = [
  { valor: 50, titulo: '50 puntos', detalle: 'Partida rápida' },
  { valor: 75, titulo: '75 puntos', detalle: 'Duración media' },
  { valor: 100, titulo: '100 puntos', detalle: 'Estándar clásico' },
  { valor: 200, titulo: '200 puntos', detalle: 'Partida larga' },
];

export function NuevaPartidaWizard({
  jugadores,
  onCrearJugadorRapido,
  onIrAJugadores,
  onCancelar,
  onIniciarPartida,
}: NuevaPartidaWizardProps) {
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [equipoAIds, setEquipoAIds] = useState<string[]>([]);
  const [equipoBIds, setEquipoBIds] = useState<string[]>([]);
  const [limitePuntos, setLimitePuntos] = useState<LimitePuntos | null>(null);
  const [primerSalidorId, setPrimerSalidorId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nombreRapido, setNombreRapido] = useState('');

  const mapaJugadores = new Map(jugadores.map((j) => [j.id, j]));
  const equipoA = equipoAIds.map((id) => mapaJugadores.get(id)).filter((j): j is Jugador => Boolean(j));
  const equipoB = equipoBIds.map((id) => mapaJugadores.get(id)).filter((j): j is Jugador => Boolean(j));
  const cuatroJugadores = [...equipoA, ...equipoB];

  const paso1Valido =
    equipoA.length === 2 &&
    equipoB.length === 2 &&
    new Set([...equipoA.map((j) => j.id), ...equipoB.map((j) => j.id)]).size === 4;
  const paso2Valido = limitePuntos !== null;
  const paso3Valido =
    primerSalidorId !== null && cuatroJugadores.some((j) => j.id === primerSalidorId);

  const toggleEquipoA = (jugadorId: string) => {
    setError(null);
    if (equipoAIds.includes(jugadorId)) {
      setEquipoAIds((prev) => prev.filter((id) => id !== jugadorId));
      if (primerSalidorId === jugadorId) setPrimerSalidorId(null);
      return;
    }
    if (equipoAIds.length >= 2) {
      setError('El Equipo A ya tiene 2 jugadores. Quita uno antes de asignar otro.');
      return;
    }
    setEquipoBIds((prev) => prev.filter((id) => id !== jugadorId));
    setEquipoAIds((prev) => [...prev, jugadorId]);
  };

  const toggleEquipoB = (jugadorId: string) => {
    setError(null);
    if (equipoBIds.includes(jugadorId)) {
      setEquipoBIds((prev) => prev.filter((id) => id !== jugadorId));
      if (primerSalidorId === jugadorId) setPrimerSalidorId(null);
      return;
    }
    if (equipoBIds.length >= 2) {
      setError('El Equipo B ya tiene 2 jugadores. Quita uno antes de asignar otro.');
      return;
    }
    setEquipoAIds((prev) => prev.filter((id) => id !== jugadorId));
    setEquipoBIds((prev) => [...prev, jugadorId]);
  };

  const manejarAgregarRapido = () => {
    const res = onCrearJugadorRapido(nombreRapido);
    if (!res.ok) {
      setError(res.error ?? 'No se pudo agregar el jugador.');
      return;
    }
    setNombreRapido('');
    setError(null);
  };

  const avanzar = () => {
    setError(null);
    if (paso === 1) {
      if (!paso1Valido) {
        setError('Debes seleccionar 4 jugadores distintos: 2 en el Equipo A y 2 en el Equipo B.');
        return;
      }
      setPaso(2);
    } else if (paso === 2) {
      if (!paso2Valido) {
        setError('Selecciona un límite de puntos para la partida.');
        return;
      }
      setPaso(3);
    } else if (paso === 3) {
      if (!paso1Valido || limitePuntos === null || !paso3Valido || primerSalidorId === null) {
        setError('Selecciona al jugador que sale en la primera mano.');
        return;
      }
      onIniciarPartida(
        [equipoA[0], equipoA[1]],
        [equipoB[0], equipoB[1]],
        limitePuntos,
        primerSalidorId
      );
    }
  };

  const retroceder = () => {
    setError(null);
    if (paso === 1) onCancelar();
    else setPaso((prev) => (prev === 3 ? 2 : 1));
  };

  // Orden de mesa alternado (A1 -> B1 -> A2 -> B2) para mostrar rotación
  const ordenMesa = paso1Valido ? [equipoA[0], equipoB[0], equipoA[1], equipoB[1]] : [];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-24">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={retroceder}
          className="min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold text-[#52525B] hover:bg-[#EFEDE8] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{paso === 1 ? 'Cancelar' : 'Paso anterior'}</span>
        </button>
        <span className="text-sm font-mono font-semibold text-[#0F5E3B] tabular-nums">
          Paso {paso} de 3
        </span>
      </div>

      <div className="w-full h-2 rounded-full bg-[#EFEDE8] overflow-hidden">
        <div
          className="h-full bg-[#0F5E3B] transition-all duration-200"
          style={{ width: `${(paso / 3) * 100}%` }}
        />
      </div>

      {error && (
        <div className="rounded-2xl bg-[#FEE2E2] border border-[#FECACA] px-4 py-3 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {paso === 1 && (
        <div className="space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-[#18181B]">1. Forma los equipos</h1>
            <p className="text-sm text-[#52525B]">
              Asigna exactamente 2 jugadores al Equipo A y 2 al Equipo B, sin repetir nombres.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#D6EFE2] border border-[#B5DFCA] p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#06331F]">Equipo A</span>
                <span className="text-xs font-mono font-bold text-[#0F5E3B] tabular-nums">
                  {equipoA.length}/2
                </span>
              </div>
              <p className="text-base font-semibold text-[#06331F]">
                {equipoA.length === 0 ? 'Sin jugadores' : equipoA.map((j) => j.nombre).join(' y ')}
              </p>
            </div>

            <div className="rounded-2xl bg-[#DBEAFE] border border-[#BFDBFE] p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#1E3A8A]">Equipo B</span>
                <span className="text-xs font-mono font-bold text-[#1E40AF] tabular-nums">
                  {equipoB.length}/2
                </span>
              </div>
              <p className="text-base font-semibold text-[#1E3A8A]">
                {equipoB.length === 0 ? 'Sin jugadores' : equipoB.map((j) => j.nombre).join(' y ')}
              </p>
            </div>
          </div>

          {jugadores.length < 4 && (
            <div className="rounded-2xl bg-white border border-[#E2DFD7] p-4 space-y-3">
              <p className="text-sm font-medium text-[#18181B]">
                Necesitas al menos 4 jugadores para comenzar (tienes {jugadores.length}).
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={nombreRapido}
                  onChange={(e) => setNombreRapido(e.target.value)}
                  placeholder="Agregar jugador rápido..."
                  className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#F8F7F4] border border-[#E2DFD7] text-sm"
                />
                <button
                  type="button"
                  onClick={manejarAgregarRapido}
                  className="min-h-[48px] px-4 rounded-xl bg-[#0F5E3B] text-white text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Agregar</span>
                </button>
                <button
                  type="button"
                  onClick={onIrAJugadores}
                  className="min-h-[48px] px-4 rounded-xl bg-[#EFEDE8] text-[#18181B] text-sm font-semibold cursor-pointer"
                >
                  Gestionar
                </button>
              </div>
            </div>
          )}

          <div className="bg-white border border-[#E2DFD7] rounded-3xl divide-y divide-[#EFEDE8]">
            {jugadores.map((jugador) => {
              const enA = equipoAIds.includes(jugador.id);
              const enB = equipoBIds.includes(jugador.id);
              return (
                <div
                  key={jugador.id}
                  className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <span className="text-base font-semibold text-[#18181B] truncate">
                    {jugador.nombre}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleEquipoA(jugador.id)}
                      className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        enA
                          ? 'bg-[#0F5E3B] text-white'
                          : 'bg-[#EFEDE8] text-[#18181B] hover:bg-[#D6EFE2]'
                      }`}
                    >
                      {enA ? '✓ Eq. A' : 'Eq. A'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleEquipoB(jugador.id)}
                      className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        enB
                          ? 'bg-[#1E40AF] text-white'
                          : 'bg-[#EFEDE8] text-[#18181B] hover:bg-[#DBEAFE]'
                      }`}
                    >
                      {enB ? '✓ Eq. B' : 'Eq. B'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {paso === 2 && (
        <div className="space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-[#18181B]">2. Modalidad de puntuación</h1>
            <p className="text-sm text-[#52525B]">
              Elige la meta de puntos. La partida finalizará automáticamente cuando un equipo la alcance o supere.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {MODALIDADES.map((mod) => {
              const seleccionada = limitePuntos === mod.valor;
              return (
                <button
                  key={mod.valor}
                  type="button"
                  onClick={() => {
                    setLimitePuntos(mod.valor);
                    setError(null);
                  }}
                  className={`min-h-[96px] p-5 rounded-3xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    seleccionada
                      ? 'bg-[#D6EFE2] border-2 border-[#0F5E3B]'
                      : 'bg-white border-[#E2DFD7] hover:border-[#C9C4B8]'
                  }`}
                >
                  <div>
                    <p className="text-2xl font-extrabold font-mono tabular-nums text-[#18181B]">
                      {mod.titulo}
                    </p>
                    <p className="text-sm text-[#52525B] mt-0.5">{mod.detalle}</p>
                  </div>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center border-2 ${
                      seleccionada
                        ? 'bg-[#0F5E3B] border-[#0F5E3B] text-white'
                        : 'border-[#C9C4B8] bg-white'
                    }`}
                  >
                    {seleccionada && <Check className="w-4 h-4" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {paso === 3 && (
        <div className="space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-[#18181B]">3. Jugador que sale</h1>
            <p className="text-sm text-[#52525B]">
              Indica quién coloca la primera ficha en la Mano #1. En las manos siguientes, el turno rotará en la mesa.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ordenMesa.map((jugador) => {
              const esEquipoA = equipoAIds.includes(jugador.id);
              const seleccionado = primerSalidorId === jugador.id;
              return (
                <button
                  key={jugador.id}
                  type="button"
                  onClick={() => {
                    setPrimerSalidorId(jugador.id);
                    setError(null);
                  }}
                  className={`min-h-[80px] p-5 rounded-3xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    seleccionado
                      ? 'bg-[#D6EFE2] border-2 border-[#0F5E3B]'
                      : 'bg-white border-[#E2DFD7] hover:border-[#C9C4B8]'
                  }`}
                >
                  <div>
                    <p className="text-lg font-bold text-[#18181B]">{jugador.nombre}</p>
                    <p className={`text-xs font-semibold ${esEquipoA ? 'text-[#0F5E3B]' : 'text-[#1E40AF]'}`}>
                      {esEquipoA ? 'Equipo A' : 'Equipo B'}
                    </p>
                  </div>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center border-2 ${
                      seleccionado
                        ? 'bg-[#0F5E3B] border-[#0F5E3B] text-white'
                        : 'border-[#C9C4B8] bg-white'
                    }`}
                  >
                    {seleccionado && <Check className="w-4 h-4" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        {paso > 1 && (
          <button
            type="button"
            onClick={retroceder}
            className="min-h-[56px] sm:w-44 px-6 rounded-2xl bg-[#EFEDE8] text-[#18181B] font-bold text-base hover:bg-[#E5E2DA] cursor-pointer"
          >
            Anterior
          </button>
        )}
        <button
          type="button"
          onClick={avanzar}
          disabled={
            (paso === 1 && !paso1Valido) ||
            (paso === 2 && !paso2Valido) ||
            (paso === 3 && !paso3Valido)
          }
          className="flex-1 min-h-[56px] px-6 rounded-2xl bg-[#0F5E3B] text-white font-bold text-base flex items-center justify-center gap-2 hover:bg-[#0B4A2E] disabled:bg-[#D4D1C7] disabled:text-[#71717A] disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {paso < 3 ? (
            <>
              <span>Continuar</span>
              <ArrowRight className="w-5 h-5" />
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              <span>Comenzar partida</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
