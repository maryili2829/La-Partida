package com.dominoparejas.app.ui.navigation

import androidx.compose.runtime.Composable
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.dominoparejas.app.ui.screens.HistorialScreen
import com.dominoparejas.app.ui.screens.InicioScreen
import com.dominoparejas.app.ui.screens.JugadoresScreen
import com.dominoparejas.app.ui.screens.MarcadorScreen
import com.dominoparejas.app.ui.screens.NuevaPartidaScreen
import com.dominoparejas.app.ui.screens.ResultadosScreen
import com.dominoparejas.app.ui.viewmodel.DominoViewModelFactory
import com.dominoparejas.app.ui.viewmodel.HistorialViewModel
import com.dominoparejas.app.ui.viewmodel.JugadoresViewModel
import com.dominoparejas.app.ui.viewmodel.MarcadorViewModel
import com.dominoparejas.app.ui.viewmodel.NuevaPartidaViewModel

object Rutas {
    const val INICIO = "inicio"
    const val JUGADORES = "jugadores"
    const val NUEVA_PARTIDA = "nueva_partida"
    const val MARCADOR = "marcador/{partidaId}"
    const val RESULTADOS = "resultados/{partidaId}"
    const val HISTORIAL = "historial"
    const val DETALLE = "detalle/{partidaId}"
}

@Composable
fun DominoNavHost(factory: DominoViewModelFactory) {
    val navController = rememberNavController()

    NavHost(navController = navController, startDestination = Rutas.INICIO) {
        composable(Rutas.INICIO) {
            val historialVm: HistorialViewModel = viewModel(factory = factory)
            InicioScreen(
                historialViewModel = historialVm,
                onNuevaPartida = { navController.navigate(Rutas.NUEVA_PARTIDA) },
                onContinuarPartida = { id -> navController.navigate("marcador/$id") },
                onAbrirJugadores = { navController.navigate(Rutas.JUGADORES) },
                onAbrirHistorial = { navController.navigate(Rutas.HISTORIAL) }
            )
        }

        composable(Rutas.JUGADORES) {
            val jugadoresVm: JugadoresViewModel = viewModel(factory = factory)
            JugadoresScreen(
                viewModel = jugadoresVm,
                onVolver = { navController.popBackStack() }
            )
        }

        composable(Rutas.NUEVA_PARTIDA) {
            val nuevaVm: NuevaPartidaViewModel = viewModel(factory = factory)
            NuevaPartidaScreen(
                viewModel = nuevaVm,
                onVolver = { navController.popBackStack() },
                onIrAJugadores = { navController.navigate(Rutas.JUGADORES) },
                onPartidaIniciada = { id ->
                    navController.navigate("marcador/$id") {
                        popUpTo(Rutas.INICIO)
                    }
                }
            )
        }

        composable(
            route = Rutas.MARCADOR,
            arguments = listOf(navArgument("partidaId") { type = NavType.LongType })
        ) { entry ->
            val partidaId = entry.arguments?.getLong("partidaId") ?: return@composable
            val marcadorVm: MarcadorViewModel = viewModel(factory = factory)
            MarcadorScreen(
                viewModel = marcadorVm,
                partidaId = partidaId,
                onPartidaFinalizada = { id ->
                    navController.navigate("resultados/$id") {
                        popUpTo(Rutas.INICIO)
                    }
                }
            )
        }

        composable(
            route = Rutas.RESULTADOS,
            arguments = listOf(navArgument("partidaId") { type = NavType.LongType })
        ) { entry ->
            val partidaId = entry.arguments?.getLong("partidaId") ?: return@composable
            val historialVm: HistorialViewModel = viewModel(factory = factory)
            ResultadosScreen(
                viewModel = historialVm,
                partidaId = partidaId,
                esDesdeHistorial = false,
                onVolverInicio = {
                    navController.popBackStack(Rutas.INICIO, inclusive = false)
                }
            )
        }

        composable(Rutas.HISTORIAL) {
            val historialVm: HistorialViewModel = viewModel(factory = factory)
            HistorialScreen(
                viewModel = historialVm,
                onVolver = { navController.popBackStack() },
                onAbrirDetalle = { id -> navController.navigate("detalle/$id") }
            )
        }

        composable(
            route = Rutas.DETALLE,
            arguments = listOf(navArgument("partidaId") { type = NavType.LongType })
        ) { entry ->
            val partidaId = entry.arguments?.getLong("partidaId") ?: return@composable
            val historialVm: HistorialViewModel = viewModel(factory = factory)
            ResultadosScreen(
                viewModel = historialVm,
                partidaId = partidaId,
                esDesdeHistorial = true,
                onVolverInicio = { navController.popBackStack() }
            )
        }
    }
}
