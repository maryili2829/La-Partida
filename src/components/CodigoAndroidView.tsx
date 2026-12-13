import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ANDROID_PROJECT_FILES, AndroidSourceFile } from '../data/androidProjectFiles';

const GRUPOS: AndroidSourceFile['group'][] = [
  'Room (Entidades, DAOs, DB)',
  'ViewModels (MVVM)',
  'Compose UI y Navegación',
  'Gradle y Manifest',
];

export function CodigoAndroidView() {
  const [archivoActivo, setArchivoActivo] = useState<AndroidSourceFile>(ANDROID_PROJECT_FILES[4]);
  const [copiado, setCopiado] = useState(false);

  const copiarArchivo = async () => {
    try {
      await navigator.clipboard.writeText(archivoActivo.content);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18181B]">
          Proyecto nativo Android (Kotlin + Jetpack Compose)
        </h1>
        <p className="text-sm sm:text-base text-[#52525B]">
          Código fuente completo en la carpeta <span className="font-mono text-[#18181B]">/android</span> con Room, MVVM (<span className="font-mono">StateFlow</span>), Navigation Compose y Material Design 3.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 bg-white border border-[#E2DFD7] rounded-3xl p-4 space-y-5 max-h-[680px] overflow-y-auto">
          {GRUPOS.map((grupo) => {
            const archivosGrupo = ANDROID_PROJECT_FILES.filter((f) => f.group === grupo);
            return (
              <div key={grupo} className="space-y-1.5">
                <h2 className="px-2 text-xs font-bold text-[#52525B]">{grupo}</h2>
                <div className="space-y-1">
                  {archivosGrupo.map((archivo) => {
                    const activo = archivo.path === archivoActivo.path;
                    return (
                      <button
                        key={archivo.path}
                        type="button"
                        onClick={() => {
                          setArchivoActivo(archivo);
                          setCopiado(false);
                        }}
                        className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-left text-xs font-mono truncate transition-colors cursor-pointer ${
                          activo
                            ? 'bg-[#0F5E3B] text-white font-semibold'
                            : 'text-[#18181B] hover:bg-[#EFEDE8]'
                        }`}
                      >
                        {archivo.path}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        <div className="lg:col-span-8 bg-[#18181B] text-[#F8F7F4] rounded-3xl overflow-hidden border border-[#27272A]">
          <div className="px-5 py-3.5 border-b border-[#27272A] flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-mono truncate text-[#D4D4D8]">
              {archivoActivo.path}
            </span>
            <button
              type="button"
              onClick={copiarArchivo}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#27272A] hover:bg-[#3F3F46] text-xs font-semibold text-white flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {copiado ? <Check className="w-4 h-4 text-[#4ADE80]" /> : <Copy className="w-4 h-4" />}
              <span>{copiado ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>
          <pre className="p-5 text-xs sm:text-sm font-mono leading-relaxed overflow-x-auto max-h-[620px]">
            <code>{archivoActivo.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
