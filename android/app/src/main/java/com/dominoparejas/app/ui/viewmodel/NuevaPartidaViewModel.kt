package com.dominoparejas.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.dominoparejas.app.data.local.entity.Jugador
import com.dominoparejas.app.data.repository.DominoRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class NuevaPartidaUiState(
    val pasoActual: Int = 1,
    val equipoA: List<Jugador> = emptyList(),
    val equipoB: List<Jugador> = emptyList(),
    val limitePuntos: Int? = null, // 50, 75, 100, 200
    val primerSalidor: Jugador? = null,
    val error: String? = null
) {
    val paso1Valido: Boolean
        get() = equipoA.size == 2 && equipoB.size == 2 &&
            (equipoA + equipoB).map { it.id }.toSet().size == 4

    val paso2Valido: Boolean
        get() = limitePuntos in listOf(50, 75, 100, 200)

    val paso3Valido: Boolean
        get() = primerSalidor != null && (equipoA + equipoB).any { it.id == primerSalidor.id }
}

class NuevaPartidaViewModel(private val repository: DominoRepository) : ViewModel() {

    val jugadoresDisponibles: StateFlow<List<Jugador>> = repository.observarJugadores()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    private val _uiState = MutableStateFlow(NuevaPartidaUiState())
    val uiState: StateFlow<NuevaPartidaUiState> = _uiState.asStateFlow()

    fun asignarAEquipoA(jugador: Jugador) {
        _uiState.update { state ->
            if (state.equipoA.any { it.id == jugador.id }) {
                val nuevoA = state.equipoA.filterNot { it.id == jugador.id }
                state.copy(
                    equipoA = nuevoA,
                    primerSalidor = if (state.primerSalidor?.id == jugador.id) null else state.primerSalidor,
                    error = null
                )
            } else {
                if (state.equipoA.size >= 2) {
                    return@update state.copy(error = "El Equipo A ya tiene 2 jugadores.")
                }
                val nuevoB = state.equipoB.filterNot { it.id == jugador.id }
                state.copy(equipoA = state.equipoA + jugador, equipoB = nuevoB, error = null)
            }
        }
    }

    fun asignarAEquipoB(jugador: Jugador) {
        _uiState.update { state ->
            if (state.equipoB.any { it.id == jugador.id }) {
                val nuevoB = state.equipoB.filterNot { it.id == jugador.id }
                state.copy(
                    equipoB = nuevoB,
                    primerSalidor = if (state.primerSalidor?.id == jugador.id) null else state.primerSalidor,
                    error = null
                )
            } else {
                if (state.equipoB.size >= 2) {
                    return@update state.copy(error = "El Equipo B ya tiene 2 jugadores.")
                }
                val nuevoA = state.equipoA.filterNot { it.id == jugador.id }
                state.copy(equipoB = state.equipoB + jugador, equipoA = nuevoA, error = null)
            }
        }
    }

    fun seleccionarLimite(limite: Int) {
        _uiState.update { it.copy(limitePuntos = limite, error = null) }
    }

    fun seleccionarPrimerSalidor(jugador: Jugador) {
        _uiState.update { it.copy(primerSalidor = jugador, error = null) }
    }

    fun siguientePaso() {
        _uiState.update { state ->
            when (state.pasoActual) {
                1 -> if (state.paso1Valido) state.copy(pasoActual = 2, error = null)
                else state.copy(error = "Selecciona 2 jugadores únicos para cada equipo.")
                2 -> if (state.paso2Valido) state.copy(pasoActual = 3, error = null)
                else state.copy(error = "Elige una modalidad de puntos.")
                else -> state
            }
        }
    }

    fun pasoAnterior() {
        _uiState.update { state ->
            state.copy(pasoActual = (state.pasoActual - 1).coerceAtLeast(1), error = null)
        }
    }

    fun iniciarPartida(onPartidaCreada: (Long) -> Unit) {
        val state = _uiState.value
        val limite = state.limitePuntos
        val salidor = state.primerSalidor
        if (!state.paso1Valido || limite == null || salidor == null) {
            _uiState.update { it.copy(error = "Completa todos los pasos antes de iniciar.") }
            return
        }
        viewModelScope.launch {
            val id = repository.crearPartida(state.equipoA, state.equipoB, limite, salidor)
            _uiState.value = NuevaPartidaUiState()
            onPartidaCreada(id)
        }
    }
}
