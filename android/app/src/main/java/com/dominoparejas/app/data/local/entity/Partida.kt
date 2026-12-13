package com.dominoparejas.app.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

enum class Equipo(val etiqueta: String) {
    EQUIPO_A("Equipo A"),
    EQUIPO_B("Equipo B")
}

@Entity(tableName = "partidas")
data class Partida(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0L,
    val fechaCreacion: Long = System.currentTimeMillis(),
    val limitePuntos: Int, // 50, 75, 100 o 200
    val equipoAJugador1Id: Long,
    val equipoAJugador2Id: Long,
    val equipoBJugador1Id: Long,
    val equipoBJugador2Id: Long,
    val equipoANombre: String,
    val equipoBNombre: String,
    val primerSalidorId: Long,
    val puntosEquipoA: Int = 0,
    val puntosEquipoB: Int = 0,
    val finalizada: Boolean = false,
    val equipoGanador: Equipo? = null
)
