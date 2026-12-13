package com.dominoparejas.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.dominoparejas.app.data.local.entity.Equipo
import com.dominoparejas.app.ui.viewmodel.HistorialViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ResultadosScreen(
    viewModel: HistorialViewModel,
    partidaId: Long,
    esDesdeHistorial: Boolean,
    onVolverInicio: () -> Unit
) {
    LaunchedEffect(partidaId) {
        viewModel.cargarDetalle(partidaId)
    }

    val detalle by viewModel.detallePartida.collectAsStateWithLifecycle()
    val partida = detalle.partida

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = if (esDesdeHistorial) "Detalle de partida" else "Resultados finales",
                        fontWeight = FontWeight.Bold
                    )
                },
                navigationIcon = {
                    if (esDesdeHistorial) {
                        IconButton(onClick = onVolverInicio) {
                            Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Volver")
                        }
                    }
                }
            )
        },
        bottomBar = {
            if (!esDesdeHistorial) {
                Surface(tonalElevation = 2.dp) {
                    Button(
                        onClick = onVolverInicio,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp)
                            .height(58.dp),
                        shape = RoundedCornerShape(18.dp)
                    ) {
                        Text("Volver al inicio", style = MaterialTheme.typography.titleLarge)
                    }
                }
            }
        }
    ) { padding ->
        if (partida == null) {
            Box(Modifier.fillMaxSize().padding(padding), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }
            return@Scaffold
        }

        val ganadorTexto = when (partida.equipoGanador) {
            Equipo.EQUIPO_A -> "Ganó Equipo A · ${partida.equipoANombre}"
            Equipo.EQUIPO_B -> "Ganó Equipo B · ${partida.equipoBNombre}"
            null -> "Empate"
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 20.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            ElevatedCard(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.elevatedCardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)
            ) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(ganadorTexto, style = MaterialTheme.typography.headlineMedium)
                    Text(
                        text = "Equipo A (${partida.puntosEquipoA})  —  Equipo B (${partida.puntosEquipoB})",
                        style = MaterialTheme.typography.titleLarge
                    )
                }
            }

            Text("Desglose de manos (${detalle.manos.size})", style = MaterialTheme.typography.titleMedium)

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text("Mano", fontWeight = FontWeight.Bold, modifier = Modifier.weight(0.7f))
                Text("Salidor", fontWeight = FontWeight.Bold, modifier = Modifier.weight(1.4f))
                Text("Ganador", fontWeight = FontWeight.Bold, modifier = Modifier.weight(1.1f))
                Text("Pts", fontWeight = FontWeight.Bold, modifier = Modifier.weight(0.6f))
            }
            HorizontalDivider()

            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(6.dp),
                contentPadding = PaddingValues(bottom = 24.dp)
            ) {
                items(detalle.manos, key = { it.id }) { mano ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 8.dp, vertical = 6.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("#${mano.numeroMano}", modifier = Modifier.weight(0.7f))
                        Text(mano.salidorNombre, modifier = Modifier.weight(1.4f))
                        Text(mano.equipoGanador.etiqueta, modifier = Modifier.weight(1.1f))
                        Text("+${mano.puntos}", fontWeight = FontWeight.Bold, modifier = Modifier.weight(0.6f))
                    }
                    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                }
            }
        }
    }
}
