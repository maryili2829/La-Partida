import { useState } from 'react';
import { Code2, History, Home, Play, Users } from 'lucide-react';
import { CodigoAndroidView } from './components/CodigoAndroidView';
import { HistorialView } from './components/HistorialView';
import { InicioView } from './components/InicioView';
import { JugadoresView } from './components/JugadoresView';
import { MarcadorView } from './components/MarcadorView';
import { NuevaPartidaWizard } from './components/NuevaPartidaWizard';
import { ResultadosView } from './components/ResultadosView';
import { useDominoStore } from './store/dominoStore';
import { Equipo, VistaActiva } from './types/domino';

export default function App() {
  const {
    jugadores,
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
  } = useDominoStore();

  const [ruta, setRuta] = useState<VistaActiva>({ vista: 'inicio' });

  const irAlMarcador = (partidaId: string) => {
    setRuta({ vista: 'marcador', partidaId });
  };

  const manejarRegistrarMano = (partidaId: string, equipoGanador: Equipo, puntos: number) => {
    const res = registrarMano(partidaId, equipoGanador, puntos);
    if (res.finalizada) {
      setRuta({ vista: 'resultados', partidaId, desdeHistorial: false });
    }
  };

  const manejarFinalizarManual = (partidaId: string) => {
    finalizarPartidaManualmente(partidaId);
    setRuta({ vista: 'resultados', partidaId, desdeHistorial: false });
  };

  const vistaActual = ruta.vista;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#18181B] flex flex-col">
      {/* Top Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 bg-[#F8F7F4]/90 backdrop-blur-md border-b border-[#E2DFD7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setRuta({ vista: 'inicio' })}
            className="text-lg font-extrabold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mesa de Dominó
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#52525B]">
            <button
              type="button"
              onClick={() => setRuta({ vista: 'inicio' })}
              className={`hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vistaActual === 'inicio' ? 'text-[#0F5E3B] underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => setRuta({ vista: 'jugadores' })}
              className={`hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vistaActual === 'jugadores' ? 'text-[#0F5E3B] underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Jugadores
            </button>
            <button
              type="button"
              onClick={() => setRuta({ vista: 'historial' })}
              className={`hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vistaActual === 'historial' ? 'text-[#0F5E3B] underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Historial
            </button>
            <button
              type="button"
              onClick={() => setRuta({ vista: 'codigo_android' })}
              className={`hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vistaActual === 'codigo_android' ? 'text-[#0F5E3B] underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Código Kotlin
            </button>
          </nav>

          <div className="shrink-0">
            {partidaActiva && vistaActual !== 'marcador' ? (
              <button
                type="button"
                onClick={() => irAlMarcador(partidaActiva.id)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F5E3B] text-white text-xs sm:text-sm font-bold hover:bg-[#0B4A2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ir al marcador
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setRuta({ vista: 'nueva_partida' })}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F5E3B] text-white text-xs sm:text-sm font-bold hover:bg-[#0B4A2E] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Nueva partida</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {ruta.vista === 'inicio' && (
          <InicioView
            jugadores={jugadores}
            partidaActiva={partidaActiva}
            historialPartidas={historialPartidas}
            onNuevaPartida={() => setRuta({ vista: 'nueva_partida' })}
            onContinuarPartida={irAlMarcador}
            onIrAJugadores={() => setRuta({ vista: 'jugadores' })}
            onIrAHistorial={() => setRuta({ vista: 'historial' })}
            onAbrirDetallePartida={(id) =>
              setRuta({ vista: 'resultados', partidaId: id, desdeHistorial: true })
            }
            onVerCodigoAndroid={() => setRuta({ vista: 'codigo_android' })}
          />
        )}

        {ruta.vista === 'jugadores' && (
          <JugadoresView
            jugadores={jugadores}
            onCrearJugador={crearJugador}
            onEditarJugador={editarJugador}
            onEliminarJugador={eliminarJugador}
          />
        )}

        {ruta.vista === 'nueva_partida' && (
          <NuevaPartidaWizard
            jugadores={jugadores}
            onCrearJugadorRapido={crearJugador}
            onIrAJugadores={() => setRuta({ vista: 'jugadores' })}
            onCancelar={() => setRuta({ vista: 'inicio' })}
            onIniciarPartida={(eqA, eqB, limite, salidorId) => {
              const id = crearPartida(eqA, eqB, limite, salidorId);
              irAlMarcador(id);
            }}
          />
        )}

        {ruta.vista === 'marcador' && (() => {
          const partida = obtenerPartida(ruta.partidaId);
          if (!partida) {
            return (
              <div className="bg-white border border-[#E2DFD7] rounded-3xl p-8 text-center space-y-4">
                <p className="text-lg font-bold">No se encontró la partida.</p>
                <button
                  type="button"
                  onClick={() => setRuta({ vista: 'inicio' })}
                  className="min-h-[48px] px-6 rounded-2xl bg-[#0F5E3B] text-white font-bold cursor-pointer"
                >
                  Volver al inicio
                </button>
              </div>
            );
          }
          if (partida.finalizada) {
            return (
              <ResultadosView
                partida={partida}
                manos={obtenerManos(partida.id)}
                desdeHistorial={false}
                onVolver={() => setRuta({ vista: 'inicio' })}
              />
            );
          }
          return (
            <MarcadorView
              partida={partida}
              manos={obtenerManos(partida.id)}
              jugadores={jugadores}
              onRegistrarMano={(eq, pts) => manejarRegistrarMano(partida.id, eq, pts)}
              onDeshacerUltimaMano={() => deshacerUltimaMano(partida.id)}
              onFinalizarManual={() => manejarFinalizarManual(partida.id)}
            />
          );
        })()}

        {ruta.vista === 'resultados' && (() => {
          const partida = obtenerPartida(ruta.partidaId);
          if (!partida) {
            return (
              <div className="bg-white border border-[#E2DFD7] rounded-3xl p-8 text-center space-y-4">
                <p className="text-lg font-bold">No se encontró la partida.</p>
                <button
                  type="button"
                  onClick={() => setRuta({ vista: 'inicio' })}
                  className="min-h-[48px] px-6 rounded-2xl bg-[#0F5E3B] text-white font-bold cursor-pointer"
                >
                  Volver al inicio
                </button>
              </div>
            );
          }
          return (
            <ResultadosView
              partida={partida}
              manos={obtenerManos(partida.id)}
              desdeHistorial={ruta.desdeHistorial}
              onVolver={() =>
                setRuta(ruta.desdeHistorial ? { vista: 'historial' } : { vista: 'inicio' })
              }
            />
          );
        })()}

        {ruta.vista === 'historial' && (
          <HistorialView
            partidas={historialPartidas}
            onAbrirDetalle={(id) =>
              setRuta({ vista: 'resultados', partidaId: id, desdeHistorial: true })
            }
            onNuevaPartida={() => setRuta({ vista: 'nueva_partida' })}
          />
        )}

        {ruta.vista === 'codigo_android' && <CodigoAndroidView />}
      </main>

      {/* Mobile Bottom Navigation Bar (4 destinations, compact <= 60px) */}
      <nav
        aria-label="Navegación principal"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2DFD7]"
      >
        <div className="grid grid-cols-4 h-15 items-center">
          <button
            type="button"
            onClick={() => setRuta({ vista: 'inicio' })}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              vistaActual === 'inicio' ? 'text-[#0F5E3B] font-bold' : 'text-[#52525B]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] leading-none">Inicio</span>
          </button>

          <button
            type="button"
            onClick={() => setRuta({ vista: 'jugadores' })}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              vistaActual === 'jugadores' ? 'text-[#0F5E3B] font-bold' : 'text-[#52525B]'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[11px] leading-none">Jugadores</span>
          </button>

          <button
            type="button"
            onClick={() => setRuta({ vista: 'historial' })}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              vistaActual === 'historial' ? 'text-[#0F5E3B] font-bold' : 'text-[#52525B]'
            }`}
          >
            <History className="w-5 h-5" />
            <span className="text-[11px] leading-none">Historial</span>
          </button>

          <button
            type="button"
            onClick={() => setRuta({ vista: 'codigo_android' })}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              vistaActual === 'codigo_android' ? 'text-[#0F5E3B] font-bold' : 'text-[#52525B]'
            }`}
          >
            <Code2 className="w-5 h-5" />
            <span className="text-[11px] leading-none">Kotlin</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
