package com.dominoparejas.app.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverter
import androidx.room.TypeConverters
import com.dominoparejas.app.data.local.dao.JugadorDao
import com.dominoparejas.app.data.local.dao.ManoDao
import com.dominoparejas.app.data.local.dao.PartidaDao
import com.dominoparejas.app.data.local.entity.Equipo
import com.dominoparejas.app.data.local.entity.Jugador
import com.dominoparejas.app.data.local.entity.Mano
import com.dominoparejas.app.data.local.entity.Partida

class DominoConverters {
    @TypeConverter
    fun fromEquipo(equipo: Equipo?): String? = equipo?.name

    @TypeConverter
    fun toEquipo(value: String?): Equipo? = value?.let { Equipo.valueOf(it) }
}

@Database(
    entities = [Jugador::class, Partida::class, Mano::class],
    version = 1,
    exportSchema = false
)
@TypeConverters(DominoConverters::class)
abstract class DominoDatabase : RoomDatabase() {
    abstract fun jugadorDao(): JugadorDao
    abstract fun partidaDao(): PartidaDao
    abstract fun manoDao(): ManoDao

    companion object {
        @Volatile
        private var INSTANCE: DominoDatabase? = null

        fun getInstance(context: Context): DominoDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    DominoDatabase::class.java,
                    "domino_parejas.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}
