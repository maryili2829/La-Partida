package com.dominoparejas.app.data.local.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.Query
import androidx.room.Update
import com.dominoparejas.app.data.local.entity.Partida
import kotlinx.coroutines.flow.Flow

@Dao
interface PartidaDao {
    @Query("SELECT * FROM partidas WHERE finalizada = 0 ORDER BY fechaCreacion DESC LIMIT 1")
    fun observarPartidaActiva(): Flow<Partida?>

    @Query("SELECT * FROM partidas WHERE finalizada = 1 ORDER BY fechaCreacion DESC")
    fun observarHistorial(): Flow<List<Partida>>

    @Query("SELECT * FROM partidas WHERE id = :partidaId")
    fun observarPorId(partidaId: Long): Flow<Partida?>

    @Query("SELECT * FROM partidas WHERE id = :partidaId")
    suspend fun obtenerPorId(partidaId: Long): Partida?

    @Insert
    suspend fun insertar(partida: Partida): Long

    @Update
    suspend fun actualizar(partida: Partida)
}
