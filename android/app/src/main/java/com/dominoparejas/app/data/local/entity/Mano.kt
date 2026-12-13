package com.dominoparejas.app.data.local.entity

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "manos",
    foreignKeys = [
        ForeignKey(
            entity = Partida::class,
            parentColumns = ["id"],
            childColumns = ["partidaId"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index(value = ["partidaId"])]
)
data class Mano(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0L,
    val partidaId: Long,
    val numeroMano: Int,
    val salidorId: Long,
    val salidorNombre: String,
    val equipoGanador: Equipo,
    val puntos: Int,
    val registradaEn: Long = System.currentTimeMillis()
)
