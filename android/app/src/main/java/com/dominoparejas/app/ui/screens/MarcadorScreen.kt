package com.dominoparejas.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Undo
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Flag
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.dominoparejas.app.data.local.entity.Equipo
import com.dominoparejas.app.ui.viewmodel.MarcadorViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MarcadorScreen(
    viewModel: MarcadorViewModel,
    partidaId: Long,
    onPartidaFinalizada: (Long) -> Unit
) {
    LaunchedEffect(partidaId) {
        viewModel.cargarPartida(partidaId)
    }

    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val equipoSeleccionado by viewModel.equipoSeleccionado.collectAsStateWithLifecycle()
    val puntosInput by viewModel.puntosInput.collectAsStateWithLifecycle()
    var mostrarDialogoFinalizar by remember { mutableStateOf(false) }

    val partida = state.partida

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = if (partida != null) "Marcador · Meta ${partida.limitePuntos}" else "Marcador",
                        fontWeight = FontWeight.Bold
                    )
                },
                actions = {
                    TextButton(onClick = { mostrarDialogoFinalizar = true }) {
                        Icon(Icons.Rounded.Flag, contentDescription = null)
                        Spacer(Modifier.width(4.dp))
                        Text("Finalizar")
                    }
                }
            )
        }
    ) { padding ->
        if (partida == null) {
            Box(Modifier.fillMaxSize().padding(padding), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }
            return@Scaffold
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 20.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Marcador en tiempo real
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                ElevatedCard(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.elevatedCardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)
                ) {
                    Column(Modifier.padding(16.dp)) {
                        Text("Equipo A", style = MaterialTheme.typography.labelMedium)
                        Text(partida.equipoANombre, style = MaterialTheme.typography.titleMedium, maxLines = 1)
                        Spacer(Modifier.height(6.dp))
                        Text(
                            text = "${partida.puntosEquipoA}",
                            style = MaterialTheme.typography.displayLarge,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                }
                ElevatedCard(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.elevatedCardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer)
                ) {
                    Column(Modifier.padding(16.dp)) {
                        Text("Equipo B", style = MaterialTheme.typography.labelMedium)
                        Text(partida.equipoBNombre, style = MaterialTheme.typography.titleMedium, maxLines = 1)
                        Spacer(Modifier.height(6.dp))
                        Text(
                            text = "${partida.puntosEquipoB}",
                            style = MaterialTheme.typography.displayLarge,
                            color = MaterialTheme.colorScheme.secondary
                        )
                    }
                }
            }

            // Mano actual y salidor
            OutlinedCard(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Mano #${state.numeroManoActual}",
                        style = MaterialTheme.typography.titleLarge
                    )
                    Text(
                        text = "Sale: ${state.salidorActual?.nombre ?: "-"}",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
            }

            // Formulario de registro
            Text("Equipo ganador de la mano", style = MaterialTheme.typography.titleMedium)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                val esA = equipoSeleccionado == Equipo.EQUIPO_A
                Button(
                    onClick = { viewModel.seleccionarEquipo(Equipo.EQUIPO_A) },
                    modifier = Modifier
                        .weight(1f)
                        .height(58.dp),
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (esA) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                        contentColor = if (esA) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                ) {
                    Text("Equipo A")
                }

                val esB = equipoSeleccionado == Equipo.EQUIPO_B
                Button(
                    onClick = { viewModel.seleccionarEquipo(Equipo.EQUIPO_B) },
                    modifier = Modifier
                        .weight(1f)
                        .height(58.dp),
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (esB) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.surfaceVariant,
                        contentColor = if (esB) MaterialTheme.colorScheme.onSecondary else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                ) {
                    Text("Equipo B")
                }
            }

            OutlinedTextField(
                value = puntosInput,
                onValueChange = viewModel::actualizarPuntosInput,
                label = { Text("Puntos obtenidos") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )

            Button(
                onClick = { viewModel.registrarMano(onPartidaFinalizada) },
                enabled = (puntosInput.toIntOrNull() ?: 0) > 0,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(60.dp),
                shape = RoundedCornerShape(18.dp)
            ) {
                Icon(Icons.Rounded.Check, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text("Registrar mano", style = MaterialTheme.typography.titleLarge)
            }

            OutlinedButton(
                onClick = viewModel::deshacerUltimaMano,
                enabled = state.manos.isNotEmpty(),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(16.dp)
            ) {
                Icon(Icons.AutoMirrored.Rounded.Undo, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text("Deshacer última mano")
            }
        }
    }

    if (mostrarDialogoFinalizar) {
        AlertDialog(
            onDismissRequest = { mostrarDialogoFinalizar = false },
            title = { Text("Finalizar partida") },
            text = { Text("¿Deseas terminar la partida ahora con el marcador actual?") },
            confirmButton = {
                Button(
                    onClick = {
                        mostrarDialogoFinalizar = false
                        viewModel.finalizarPartidaManualmente(onPartidaFinalizada)
                    }
                ) {
                    Text("Finalizar")
                }
            },
            dismissButton = {
                TextButton(onClick = { mostrarDialogoFinalizar = false }) {
                    Text("Cancelar")
                }
            }
        )
    }
}
