import { FormEvent, useState } from 'react';
import { Check, Pencil, Plus, Trash2, UserRound, X } from 'lucide-react';
import { Jugador } from '../types/domino';

interface JugadoresViewProps {
  jugadores: Jugador[];
  onCrearJugador: (nombre: string) => { ok: boolean; error?: string };
  onEditarJugador: (id: string, nuevoNombre: string) => { ok: boolean; error?: string };
  onEliminarJugador: (id: string) => void;
}

export function JugadoresView({
  jugadores,
  onCrearJugador,
  onEditarJugador,
  onEliminarJugador,
}: JugadoresViewProps) {
  const [nombreNuevo, setNombreNuevo] = useState('');
  const [errorForm, setErrorForm] = useState<string | null>(null);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nombreEditado, setNombreEditado] = useState('');
  const [errorEdicion, setErrorEdicion] = useState<string | null>(null);

  const manejarAgregar = (e: FormEvent) => {
    e.preventDefault();
    const res = onCrearJugador(nombreNuevo);
    if (!res.ok) {
      setErrorForm(res.error ?? 'Error al guardar jugador.');
      return;
    }
    setNombreNuevo('');
    setErrorForm(null);
  };

  const iniciarEdicion = (jugador: Jugador) => {
    setEditandoId(jugador.id);
    setNombreEditado(jugador.nombre);
    setErrorEdicion(null);
  };

  const guardarEdicion = (id: string) => {
    const res = onEditarJugador(id, nombreEditado);
    if (!res.ok) {
      setErrorEdicion(res.error ?? 'No se pudo actualizar.');
      return;
    }
    setEditandoId(null);
    setErrorEdicion(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18181B]">Gestión de jugadores</h1>
        <p className="text-sm sm:text-base text-[#52525B]">
          Guarda los nombres de quienes juegan habitualmente para armar parejas en segundos.
        </p>
      </div>

      <form
        onSubmit={manejarAgregar}
        className="bg-white border border-[#E2DFD7] rounded-3xl p-5 sm:p-6 space-y-3"
      >
        <label htmlFor="nuevo-jugador" className="block text-sm font-semibold text-[#18181B]">
          Agregar nuevo jugador
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="nuevo-jugador"
            type="text"
            value={nombreNuevo}
            onChange={(e) => {
              setNombreNuevo(e.target.value);
              if (errorForm) setErrorForm(null);
            }}
            placeholder="Ej. Alejandro"
            maxLength={32}
            className="flex-1 min-h-[52px] px-4 rounded-2xl bg-[#F8F7F4] border border-[#E2DFD7] text-base text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#0F5E3B]"
          />
          <button
            type="submit"
            className="min-h-[52px] px-6 py-3 rounded-2xl bg-[#0F5E3B] text-white font-bold text-base flex items-center justify-center gap-2 hover:bg-[#0B4A2E] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-5 h-5" />
            <span>Agregar jugador</span>
          </button>
        </div>
        {errorForm && <p className="text-sm font-medium text-[#B91C1C]">{errorForm}</p>}
      </form>

      <div className="bg-white border border-[#E2DFD7] rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#EFEDE8]">
          <h2 className="text-lg font-bold text-[#18181B]">Jugadores registrados</h2>
          <span className="text-sm font-mono tabular-nums text-[#52525B]">
            {jugadores.length} {jugadores.length === 1 ? 'jugador' : 'jugadores'}
          </span>
        </div>

        {jugadores.length === 0 ? (
          <div className="py-12 text-center space-y-1">
            <p className="text-base font-medium text-[#52525B]">No hay jugadores guardados.</p>
            <p className="text-sm text-[#71717A]">Necesitas al menos 4 jugadores para iniciar una partida.</p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EFEDE8]">
            {jugadores.map((jugador) => {
              const estaEditando = editandoId === jugador.id;
              return (
                <li key={jugador.id} className="py-3.5">
                  {estaEditando ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={nombreEditado}
                          onChange={(e) => {
                            setNombreEditado(e.target.value);
                            if (errorEdicion) setErrorEdicion(null);
                          }}
                          autoFocus
                          maxLength={32}
                          className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#F8F7F4] border border-[#0F5E3B] text-base text-[#18181B] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => guardarEdicion(jugador.id)}
                          aria-label="Guardar nombre"
                          className="min-h-[48px] min-w-[48px] rounded-xl bg-[#0F5E3B] text-white flex items-center justify-center hover:bg-[#0B4A2E] cursor-pointer"
                        >
                          <Check className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditandoId(null);
                            setErrorEdicion(null);
                          }}
                          aria-label="Cancelar edición"
                          className="min-h-[48px] min-w-[48px] rounded-xl bg-[#EFEDE8] text-[#18181B] flex items-center justify-center hover:bg-[#E5E2DA] cursor-pointer"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      {errorEdicion && <p className="text-sm font-medium text-[#B91C1C]">{errorEdicion}</p>}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-[#EFEDE8] flex items-center justify-center shrink-0">
                          <UserRound className="w-5 h-5 text-[#52525B]" />
                        </div>
                        <span className="text-base font-semibold text-[#18181B] truncate">
                          {jugador.nombre}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(jugador)}
                          aria-label={`Editar a ${jugador.nombre}`}
                          className="min-h-[44px] min-w-[44px] rounded-xl text-[#52525B] hover:bg-[#EFEDE8] hover:text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEliminarJugador(jugador.id)}
                          aria-label={`Eliminar a ${jugador.nombre}`}
                          className="min-h-[44px] min-w-[44px] rounded-xl text-[#B91C1C] hover:bg-[#FEE2E2] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
