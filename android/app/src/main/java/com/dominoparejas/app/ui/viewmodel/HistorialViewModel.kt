package com.dominoparejas.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.dominoparejas.app.data.local.entity.Mano
import com.dominoparejas.app.data.local.entity.Partida
import com.dominoparejas.app.data.repository.DominoRepository
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn

data class DetallePartidaUiState(
    val partida: Partida? = null,
    val manos: List<Mano> = emptyList()
)

@OptIn(ExperimentalCoroutinesApi::class)
class HistorialViewModel(private val repository: DominoRepository) : ViewModel() {

    val historialPartidas: StateFlow<List<Partida>> = repository.observarHistorial()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val partidaActiva: StateFlow<Partida?> = repository.observarPartidaActiva()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)

    private val detalleIdFlow = MutableStateFlow<Long?>(null)

    val detallePartida: StateFlow<DetallePartidaUiState> = detalleIdFlow
        .filterNotNull()
        .flatMapLatest { id ->
            combine(
                repository.observarPartida(id),
                repository.observarManos(id)
            ) { partida, manos ->
                DetallePartidaUiState(partida = partida, manos = manos)
            }
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), DetallePartidaUiState())

    fun cargarDetalle(partidaId: Long) {
        detalleIdFlow.value = partidaId
    }
}
