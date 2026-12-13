package com.dominoparejas.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.dominoparejas.app.data.local.entity.Jugador
import com.dominoparejas.app.ui.viewmodel.NuevaPartidaViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NuevaPartidaScreen(
    viewModel: NuevaPartidaViewModel,
    onVolver: () -> Unit,
    onIrAJugadores: () -> Unit,
    onPartidaIniciada: (Long) -> Unit
) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val jugadores by viewModel.jugadoresDisponibles.collectAsStateWithLifecycle()

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Nueva partida · Paso ${state.pasoActual} de 3", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(
                        onClick = {
                            if (state.pasoActual == 1) onVolver() else viewModel.pasoAnterior()
                        }
                    ) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Atrás")
                    }
                }
            )
        },
        bottomBar = {
            Surface(tonalElevation = 3.dp) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    if (state.pasoActual > 1) {
                        OutlinedButton(
                            onClick = { viewModel.pasoAnterior() },
                            modifier = Modifier
                                .weight(1f)
                                .height(56.dp),
                            shape = RoundedCornerShape(16.dp)
                        ) {
                            Text("Anterior")
                        }
                    }

                    Button(
                        onClick = {
                            if (state.pasoActual < 3) {
                                viewModel.siguientePaso()
                            } else {
                                viewModel.iniciarPartida(onPartidaIniciada)
                            }
                        },
                        enabled = when (state.pasoActual) {
                            1 -> state.paso1Valido
                            2 -> state.paso2Valido
                            else -> state.paso3Valido
                        },
                        modifier = Modifier
                            .weight(1.5f)
                            .height(56.dp),
                        shape = RoundedCornerShape(16.dp)
                    ) {
                        Text(if (state.pasoActual < 3) "Continuar" else "Comenzar partida")
                    }
                }
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 20.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            LinearProgressIndicator(
                progress = { state.pasoActual / 3f },
                modifier = Modifier.fillMaxWidth()
            )

            state.error?.let { msg ->
                Text(msg, color = MaterialTheme.colorScheme.error)
            }

            when (state.pasoActual) {
                1 -> PasoSeleccionEquipos(
                    jugadores = jugadores,
                    equipoA = state.equipoA,
                    equipoB = state.equipoB,
                    onToggleA = viewModel::asignarAEquipoA,
                    onToggleB = viewModel::asignarAEquipoB,
                    onIrAJugadores = onIrAJugadores
                )
                2 -> PasoLimitePuntos(
                    limiteSeleccionado = state.limitePuntos,
                    onSeleccionar = viewModel::seleccionarLimite
                )
                3 -> PasoPrimerSalidor(
                    jugadoresSeleccionados = state.equipoA + state.equipoB,
                    salidorSeleccionado = state.primerSalidor,
                    onSeleccionar = viewModel::seleccionarPrimerSalidor
                )
            }
        }
    }
}

@Composable
private fun PasoSeleccionEquipos(
    jugadores: List<Jugador>,
    equipoA: List<Jugador>,
    equipoB: List<Jugador>,
    onToggleA: (Jugador) -> Unit,
    onToggleB: (Jugador) -> Unit,
    onIrAJugadores: () -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Selecciona 2 jugadores para cada equipo", style = MaterialTheme.typography.titleLarge)

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            ElevatedCard(
                modifier = Modifier.weight(1f),
                colors = CardDefaults.elevatedCardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)
            ) {
                Column(Modifier.padding(12.dp)) {
                    Text("Equipo A (${equipoA.size}/2)", fontWeight = FontWeight.Bold)
                    Text(
                        text = if (equipoA.isEmpty()) "Sin asignar" else equipoA.joinToString(" & ") { it.nombre },
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
            ElevatedCard(
                modifier = Modifier.weight(1f),
                colors = CardDefaults.elevatedCardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer)
            ) {
                Column(Modifier.padding(12.dp)) {
                    Text("Equipo B (${equipoB.size}/2)", fontWeight = FontWeight.Bold)
                    Text(
                        text = if (equipoB.isEmpty()) "Sin asignar" else equipoB.joinToString(" & ") { it.nombre },
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        }

        if (jugadores.size < 4) {
            OutlinedCard(modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Necesitas al menos 4 jugadores registrados (tienes ${jugadores.size}).")
                    Button(onClick = onIrAJugadores) {
                        Text("Ir a Gestión de jugadores")
                    }
                }
            }
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(jugadores, key = { it.id }) { jugador ->
                val enA = equipoA.any { it.id == jugador.id }
                val enB = equipoB.any { it.id == jugador.id }
                OutlinedCard(modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = jugador.nombre,
                            style = MaterialTheme.typography.titleMedium,
                            modifier = Modifier.weight(1f)
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            FilterChip(
                                selected = enA,
                                onClick = { onToggleA(jugador) },
                                label = { Text("Eq. A") }
                            )
                            FilterChip(
                                selected = enB,
                                onClick = { onToggleB(jugador) },
                                label = { Text("Eq. B") }
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PasoLimitePuntos(
    limiteSeleccionado: Int?,
    onSeleccionar: (Int) -> Unit
) {
    val opciones = listOf(50, 75, 100, 200)
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Elige la meta de puntos", style = MaterialTheme.typography.titleLarge)
        opciones.forEach { limite ->
            val seleccionado = limiteSeleccionado == limite
            OutlinedCard(
                onClick = { onSeleccionar(limite) },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(72.dp),
                shape = RoundedCornerShape(18.dp),
                border = BorderStroke(
                    width = if (seleccionado) 2.5.dp else 1.dp,
                    color = if (seleccionado) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant
                ),
                colors = CardDefaults.outlinedCardColors(
                    containerColor = if (seleccionado) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface
                )
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 20.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    RadioButton(selected = seleccionado, onClick = { onSeleccionar(limite) })
                    Spacer(Modifier.width(12.dp))
                    Text("$limite puntos", style = MaterialTheme.typography.titleLarge)
                }
            }
        }
    }
}

@Composable
private fun PasoPrimerSalidor(
    jugadoresSeleccionados: List<Jugador>,
    salidorSeleccionado: Jugador?,
    onSeleccionar: (Jugador) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("¿Quién sale en la primera mano?", style = MaterialTheme.typography.titleLarge)
        jugadoresSeleccionados.forEach { jugador ->
            val seleccionado = salidorSeleccionado?.id == jugador.id
            OutlinedCard(
                onClick = { onSeleccionar(jugador) },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(68.dp),
                shape = RoundedCornerShape(18.dp),
                border = BorderStroke(
                    width = if (seleccionado) 2.5.dp else 1.dp,
                    color = if (seleccionado) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant
                ),
                colors = CardDefaults.outlinedCardColors(
                    containerColor = if (seleccionado) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface
                )
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 20.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    RadioButton(selected = seleccionado, onClick = { onSeleccionar(jugador) })
                    Spacer(Modifier.width(12.dp))
                    Text(jugador.nombre, style = MaterialTheme.typography.titleLarge)
                }
            }
        }
    }
}
