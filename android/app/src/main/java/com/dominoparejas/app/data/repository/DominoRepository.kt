package com.dominoparejas.app.data.repository

import androidx.room.withTransaction
import com.dominoparejas.app.data.local.DominoDatabase
import com.dominoparejas.app.data.local.entity.Equipo
import com.dominoparejas.app.data.local.entity.Jugador
import com.dominoparejas.app.data.local.entity.Mano
import com.dominoparejas.app.data.local.entity.Partida
import kotlinx.coroutines.flow.Flow

class DominoRepository(private val db: DominoDatabase) {
    private val jugadorDao = db.jugadorDao()
    private val partidaDao = db.partidaDao()
    private val manoDao = db.manoDao()

    fun observarJugadores(): Flow<List<Jugador>> = jugadorDao.observarTodos()

    fun observarPartidaActiva(): Flow<Partida?> = partidaDao.observarPartidaActiva()

    fun observarHistorial(): Flow<List<Partida>> = partidaDao.observarHistorial()

    fun observarPartida(partidaId: Long): Flow<Partida?> = partidaDao.observarPorId(partidaId)

    fun observarManos(partidaId: Long): Flow<List<Mano>> = manoDao.observarPorPartida(partidaId)

    suspend fun crearJugador(nombre: String) {
        jugadorDao.insertar(Jugador(nombre = nombre.trim()))
    }

    suspend fun actualizarJugador(jugador: Jugador, nuevoNombre: String) {
        jugadorDao.actualizar(jugador.copy(nombre = nuevoNombre.trim()))
    }

    suspend fun eliminarJugador(jugador: Jugador) {
        jugadorDao.eliminar(jugador)
    }

    suspend fun crearPartida(
        equipoA: List<Jugador>,
        equipoB: List<Jugador>,
        limitePuntos: Int,
        primerSalidor: Jugador
    ): Long {
        require(equipoA.size == 2 && equipoB.size == 2) {
            "Cada equipo debe tener exactamente 2 jugadores."
        }
        val todosIds = (equipoA + equipoB).map { it.id }.toSet()
        require(todosIds.size == 4) { "No puede haber jugadores repetidos." }
        require(todosIds.contains(primerSalidor.id)) {
            "El salidor debe ser uno de los 4 jugadores seleccionados."
        }

        val partida = Partida(
            limitePuntos = limitePuntos,
            equipoAJugador1Id = equipoA[0].id,
            equipoAJugador2Id = equipoA[1].id,
            equipoBJugador1Id = equipoB[0].id,
            equipoBJugador2Id = equipoB[1].id,
            equipoANombre = "${equipoA[0].nombre} & ${equipoA[1].nombre}",
            equipoBNombre = "${equipoB[0].nombre} & ${equipoB[1].nombre}",
            primerSalidorId = primerSalidor.id
        )
        return partidaDao.insertar(partida)
    }

    suspend fun registrarMano(
        partidaId: Long,
        salidor: Jugador,
        equipoGanador: Equipo,
        puntos: Int
    ): Boolean {
        return db.withTransaction {
            val partida = partidaDao.obtenerPorId(partidaId) ?: return@withTransaction false
            if (partida.finalizada) return@withTransaction true

            val manosExistentes = manoDao.obtenerPorPartida(partidaId)
            val numeroMano = manosExistentes.size + 1

            manoDao.insertar(
                Mano(
                    partidaId = partidaId,
                    numeroMano = numeroMano,
                    salidorId = salidor.id,
                    salidorNombre = salidor.nombre,
                    equipoGanador = equipoGanador,
                    puntos = puntos
                )
            )

            val nuevoTotalA = partida.puntosEquipoA + if (equipoGanador == Equipo.EQUIPO_A) puntos else 0
            val nuevoTotalB = partida.puntosEquipoB + if (equipoGanador == Equipo.EQUIPO_B) puntos else 0
            val alcanzoLimite = nuevoTotalA >= partida.limitePuntos || nuevoTotalB >= partida.limitePuntos

            val ganadorFinal = when {
                !alcanzoLimite -> null
                nuevoTotalA > nuevoTotalB -> Equipo.EQUIPO_A
                nuevoTotalB > nuevoTotalA -> Equipo.EQUIPO_B
                else -> equipoGanador
            }

            partidaDao.actualizar(
                partida.copy(
                    puntosEquipoA = nuevoTotalA,
                    puntosEquipoB = nuevoTotalB,
                    finalizada = alcanzoLimite,
                    equipoGanador = ganadorFinal
                )
            )
            alcanzoLimite
        }
    }

    suspend fun deshacerUltimaMano(partidaId: Long) {
        db.withTransaction {
            val partida = partidaDao.obtenerPorId(partidaId) ?: return@withTransaction
            val ultima = manoDao.obtenerUltimaMano(partidaId) ?: return@withTransaction
            manoDao.eliminar(ultima)

            val manosRestantes = manoDao.obtenerPorPartida(partidaId)
            val totalA = manosRestantes.filter { it.equipoGanador == Equipo.EQUIPO_A }.sumOf { it.puntos }
            val totalB = manosRestantes.filter { it.equipoGanador == Equipo.EQUIPO_B }.sumOf { it.puntos }

            partidaDao.actualizar(
                partida.copy(
                    puntosEquipoA = totalA,
                    puntosEquipoB = totalB,
                    finalizada = false,
                    equipoGanador = null
                )
            )
        }
    }

    suspend fun finalizarPartidaManualmente(partidaId: Long) {
        db.withTransaction {
            val partida = partidaDao.obtenerPorId(partidaId) ?: return@withTransaction
            val ganador = when {
                partida.puntosEquipoA > partida.puntosEquipoB -> Equipo.EQUIPO_A
                partida.puntosEquipoB > partida.puntosEquipoA -> Equipo.EQUIPO_B
                else -> null
            }
            partidaDao.actualizar(
                partida.copy(
                    finalizada = true,
                    equipoGanador = ganador
                )
            )
        }
    }

    suspend fun obtenerJugadoresDeMesa(partida: Partida): List<Jugador> {
        val mapa = jugadorDao.obtenerPorIds(
            listOf(
                partida.equipoAJugador1Id,
                partida.equipoBJugador1Id,
                partida.equipoAJugador2Id,
                partida.equipoBJugador2Id
            )
        ).associateBy { it.id }

        // Orden alternado en la mesa: A1 -> B1 -> A2 -> B2
        return listOfNotNull(
            mapa[partida.equipoAJugador1Id],
            mapa[partida.equipoBJugador1Id],
            mapa[partida.equipoAJugador2Id],
            mapa[partida.equipoBJugador2Id]
        )
    }
}
