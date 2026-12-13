package com.dominoparejas.app.data.local.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.Query
import com.dominoparejas.app.data.local.entity.Mano
import kotlinx.coroutines.flow.Flow

@Dao
interface ManoDao {
    @Query("SELECT * FROM manos WHERE partidaId = :partidaId ORDER BY numeroMano ASC")
    fun observarPorPartida(partidaId: Long): Flow<List<Mano>>

    @Query("SELECT * FROM manos WHERE partidaId = :partidaId ORDER BY numeroMano ASC")
    suspend fun obtenerPorPartida(partidaId: Long): List<Mano>

    @Query("SELECT * FROM manos WHERE partidaId = :partidaId ORDER BY numeroMano DESC LIMIT 1")
    suspend fun obtenerUltimaMano(partidaId: Long): Mano?

    @Insert
    suspend fun insertar(mano: Mano): Long

    @Delete
    suspend fun eliminar(mano: Mano)
}
