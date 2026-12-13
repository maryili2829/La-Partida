package com.dominoparejas.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.dominoparejas.app.data.local.entity.Jugador
import com.dominoparejas.app.data.repository.DominoRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class JugadoresViewModel(private val repository: DominoRepository) : ViewModel() {

    val jugadores: StateFlow<List<Jugador>> = repository.observarJugadores()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    private val _mensajeError = MutableStateFlow<String?>(null)
    val mensajeError: StateFlow<String?> = _mensajeError.asStateFlow()

    fun limpiarError() {
        _mensajeError.value = null
    }

    fun crearJugador(nombre: String) {
        val limpio = nombre.trim()
        if (limpio.isEmpty()) {
            _mensajeError.value = "Escribe un nombre válido."
            return
        }
        if (jugadores.value.any { it.nombre.equals(limpio, ignoreCase = true) }) {
            _mensajeError.value = "Ya existe un jugador con ese nombre."
            return
        }
        viewModelScope.launch {
            repository.crearJugador(limpio)
        }
    }

    fun editarJugador(jugador: Jugador, nuevoNombre: String) {
        val limpio = nuevoNombre.trim()
        if (limpio.isEmpty()) {
            _mensajeError.value = "El nombre no puede estar vacío."
            return
        }
        if (jugadores.value.any { it.id != jugador.id && it.nombre.equals(limpio, ignoreCase = true) }) {
            _mensajeError.value = "Ya existe otro jugador con ese nombre."
            return
        }
        viewModelScope.launch {
            repository.actualizarJugador(jugador, limpio)
        }
    }

    fun eliminarJugador(jugador: Jugador) {
        viewModelScope.launch {
            repository.eliminarJugador(jugador)
        }
    }
}

class DominoViewModelFactory(private val repository: DominoRepository) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        return when {
            modelClass.isAssignableFrom(JugadoresViewModel::class.java) -> JugadoresViewModel(repository) as T
            modelClass.isAssignableFrom(NuevaPartidaViewModel::class.java) -> NuevaPartidaViewModel(repository) as T
            modelClass.isAssignableFrom(MarcadorViewModel::class.java) -> MarcadorViewModel(repository) as T
            modelClass.isAssignableFrom(HistorialViewModel::class.java) -> HistorialViewModel(repository) as T
            else -> throw IllegalArgumentException("ViewModel desconocido: ${modelClass.name}")
        }
    }
}
