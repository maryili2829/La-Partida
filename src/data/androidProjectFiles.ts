import settingsGradle from '../../android/settings.gradle.kts?raw';
import rootBuildGradle from '../../android/build.gradle.kts?raw';
import appBuildGradle from '../../android/app/build.gradle.kts?raw';
import manifestXml from '../../android/app/src/main/AndroidManifest.xml?raw';
import jugadorKt from '../../android/app/src/main/java/com/dominoparejas/app/data/local/entity/Jugador.kt?raw';
import partidaKt from '../../android/app/src/main/java/com/dominoparejas/app/data/local/entity/Partida.kt?raw';
import manoKt from '../../android/app/src/main/java/com/dominoparejas/app/data/local/entity/Mano.kt?raw';
import jugadorDaoKt from '../../android/app/src/main/java/com/dominoparejas/app/data/local/dao/JugadorDao.kt?raw';
import partidaDaoKt from '../../android/app/src/main/java/com/dominoparejas/app/data/local/dao/PartidaDao.kt?raw';
import manoDaoKt from '../../android/app/src/main/java/com/dominoparejas/app/data/local/dao/ManoDao.kt?raw';
import databaseKt from '../../android/app/src/main/java/com/dominoparejas/app/data/local/DominoDatabase.kt?raw';
import repositoryKt from '../../android/app/src/main/java/com/dominoparejas/app/data/repository/DominoRepository.kt?raw';
import jugadoresVmKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/viewmodel/JugadoresViewModel.kt?raw';
import nuevaPartidaVmKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/viewmodel/NuevaPartidaViewModel.kt?raw';
import marcadorVmKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/viewmodel/MarcadorViewModel.kt?raw';
import historialVmKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/viewmodel/HistorialViewModel.kt?raw';
import themeKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/theme/Theme.kt?raw';
import navHostKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/navigation/DominoNavHost.kt?raw';
import inicioScreenKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/screens/InicioScreen.kt?raw';
import jugadoresScreenKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/screens/JugadoresScreen.kt?raw';
import nuevaPartidaScreenKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/screens/NuevaPartidaScreen.kt?raw';
import marcadorScreenKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/screens/MarcadorScreen.kt?raw';
import resultadosScreenKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/screens/ResultadosScreen.kt?raw';
import historialScreenKt from '../../android/app/src/main/java/com/dominoparejas/app/ui/screens/HistorialScreen.kt?raw';
import applicationKt from '../../android/app/src/main/java/com/dominoparejas/app/DominoApplication.kt?raw';
import mainActivityKt from '../../android/app/src/main/java/com/dominoparejas/app/MainActivity.kt?raw';

export interface AndroidSourceFile {
  path: string;
  group: 'Gradle y Manifest' | 'Room (Entidades, DAOs, DB)' | 'ViewModels (MVVM)' | 'Compose UI y Navegación';
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  { path: 'app/build.gradle.kts', group: 'Gradle y Manifest', content: appBuildGradle },
  { path: 'build.gradle.kts', group: 'Gradle y Manifest', content: rootBuildGradle },
  { path: 'settings.gradle.kts', group: 'Gradle y Manifest', content: settingsGradle },
  { path: 'app/src/main/AndroidManifest.xml', group: 'Gradle y Manifest', content: manifestXml },

  { path: 'data/local/entity/Jugador.kt', group: 'Room (Entidades, DAOs, DB)', content: jugadorKt },
  { path: 'data/local/entity/Partida.kt', group: 'Room (Entidades, DAOs, DB)', content: partidaKt },
  { path: 'data/local/entity/Mano.kt', group: 'Room (Entidades, DAOs, DB)', content: manoKt },
  { path: 'data/local/dao/JugadorDao.kt', group: 'Room (Entidades, DAOs, DB)', content: jugadorDaoKt },
  { path: 'data/local/dao/PartidaDao.kt', group: 'Room (Entidades, DAOs, DB)', content: partidaDaoKt },
  { path: 'data/local/dao/ManoDao.kt', group: 'Room (Entidades, DAOs, DB)', content: manoDaoKt },
  { path: 'data/local/DominoDatabase.kt', group: 'Room (Entidades, DAOs, DB)', content: databaseKt },
  { path: 'data/repository/DominoRepository.kt', group: 'Room (Entidades, DAOs, DB)', content: repositoryKt },

  { path: 'ui/viewmodel/JugadoresViewModel.kt', group: 'ViewModels (MVVM)', content: jugadoresVmKt },
  { path: 'ui/viewmodel/NuevaPartidaViewModel.kt', group: 'ViewModels (MVVM)', content: nuevaPartidaVmKt },
  { path: 'ui/viewmodel/MarcadorViewModel.kt', group: 'ViewModels (MVVM)', content: marcadorVmKt },
  { path: 'ui/viewmodel/HistorialViewModel.kt', group: 'ViewModels (MVVM)', content: historialVmKt },

  { path: 'MainActivity.kt', group: 'Compose UI y Navegación', content: mainActivityKt },
  { path: 'DominoApplication.kt', group: 'Compose UI y Navegación', content: applicationKt },
  { path: 'ui/theme/Theme.kt', group: 'Compose UI y Navegación', content: themeKt },
  { path: 'ui/navigation/DominoNavHost.kt', group: 'Compose UI y Navegación', content: navHostKt },
  { path: 'ui/screens/InicioScreen.kt', group: 'Compose UI y Navegación', content: inicioScreenKt },
  { path: 'ui/screens/JugadoresScreen.kt', group: 'Compose UI y Navegación', content: jugadoresScreenKt },
  { path: 'ui/screens/NuevaPartidaScreen.kt', group: 'Compose UI y Navegación', content: nuevaPartidaScreenKt },
  { path: 'ui/screens/MarcadorScreen.kt', group: 'Compose UI y Navegación', content: marcadorScreenKt },
  { path: 'ui/screens/ResultadosScreen.kt', group: 'Compose UI y Navegación', content: resultadosScreenKt },
  { path: 'ui/screens/HistorialScreen.kt', group: 'Compose UI y Navegación', content: historialScreenKt },
];
