package com.dominoparejas.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.dominoparejas.app.data.local.entity.Equipo
import com.dominoparejas.app.data.local.entity.Jugador
import com.dominoparejas.app.data.local.entity.Mano
import com.dominoparejas.app.data.local.entity.Partida
import com.dominoparejas.app.data.repository.DominoRepository
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class MarcadorUiState(
    val partida: Partida? = null,
    val manos: List<Mano> = emptyList(),
    val jugadoresMesa: List<Jugador> = emptyList(),
    val numeroManoActual: Int = 1,
    val salidorActual: Jugador? = null
)

@OptIn(ExperimentalCoroutinesApi::class)
class MarcadorViewModel(private val repository: DominoRepository) : ViewModel() {

    private val partidaIdFlow = MutableStateFlow<Long?>(null)
    private val jugadoresMesaFlow = MutableStateFlow<List<Jugador>>(emptyList())

    val uiState: StateFlow<MarcadorUiState> = partidaIdFlow
        .filterNotNull()
        .flatMapLatest { id ->
            combine(
                repository.observarPartida(id),
                repository.observarManos(id),
                jugadoresMesaFlow
            ) { partida, manos, jugadores ->
                val numeroMano = manos.size + 1
                val salidor = calcularSalidor(partida, jugadores, manos.size)
                MarcadorUiState(
                    partida = partida,
                    manos = manos,
                    jugadoresMesa = jugadores,
                    numeroManoActual = numeroMano,
                    salidorActual = salidor
                )
            }
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), MarcadorUiState())

    private val _equipoSeleccionado = MutableStateFlow(Equipo.EQUIPO_A)
    val equipoSeleccionado: StateFlow<Equipo> = _equipoSeleccionado.asStateFlow()

    private val _puntosInput = MutableStateFlow("")
    val puntosInput: StateFlow<String> = _puntosInput.asStateFlow()

    fun cargarPartida(partidaId: Long) {
        if (partidaIdFlow.value == partidaId) return
        partidaIdFlow.value = partidaId
        viewModelScope.launch {
            repository.observarPartida(partidaId).filterNotNull().collect { partida ->
                if (jugadoresMesaFlow.value.isEmpty()) {
                    jugadoresMesaFlow.value = repository.obtenerJugadoresDeMesa(partida)
                }
            }
        }
    }

    fun seleccionarEquipo(equipo: Equipo) {
        _equipoSeleccionado.value = equipo
    }

    fun actualizarPuntosInput(valor: String) {
        if (valor.all { it.isDigit() } && valor.length <= 3) {
            _puntosInput.value = valor
        }
    }

    fun registrarMano(onPartidaFinalizada: (Long) -> Unit) {
        val state = uiState.value
        val partida = state.partida ?: return
        val salidor = state.salidorActual ?: return
        val puntos = _puntosInput.value.toIntOrNull() ?: return
        if (puntos <= 0) return

        viewModelScope.launch {
            val finalizada = repository.registrarMano(
                partidaId = partida.id,
                salidor = salidor,
                equipoGanador = _equipoSeleccionado.value,
                puntos = puntos
            )
            _puntosInput.value = ""
            if (finalizada) {
                onPartidaFinalizada(partida.id)
            }
        }
    }

    fun deshacerUltimaMano() {
        val partidaId = uiState.value.partida?.id ?: return
        viewModelScope.launch {
            repository.deshacerUltimaMano(partidaId)
        }
    }

    fun finalizarPartidaManualmente(onFinalizada: (Long) -> Unit) {
        val partidaId = uiState.value.partida?.id ?: return
        viewModelScope.launch {
            repository.finalizarPartidaManualmente(partidaId)
            onFinalizada(partidaId)
        }
    }

    private fun calcularSalidor(
        partida: Partida?,
        jugadoresMesa: List<Jugador>,
        manosJugadas: Int
    ): Jugador? {
        if (partida == null || jugadoresMesa.isEmpty()) return null
        val indiceInicial = jugadoresMesa.indexOfFirst { it.id == partida.primerSalidorId }
            .takeIf { it >= 0 } ?: 0
        val indiceActual = (indiceInicial + manosJugadas) % jugadoresMesa.size
        return jugadoresMesa[indiceActual]
    }
}
