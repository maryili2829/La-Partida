package com.dominoparejas.app.data.local.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.dominoparejas.app.data.local.entity.Jugador
import kotlinx.coroutines.flow.Flow

@Dao
interface JugadorDao {
    @Query("SELECT * FROM jugadores ORDER BY nombre COLLATE NOCASE ASC")
    fun observarTodos(): Flow<List<Jugador>>

    @Query("SELECT * FROM jugadores WHERE id IN (:ids)")
    suspend fun obtenerPorIds(ids: List<Long>): List<Jugador>

    @Insert(onConflict = OnConflictStrategy.ABORT)
    suspend fun insertar(jugador: Jugador): Long

    @Update
    suspend fun actualizar(jugador: Jugador)

    @Delete
    suspend fun eliminar(jugador: Jugador)
}
