package com.dominoparejas.app

import android.app.Application
import com.dominoparejas.app.data.local.DominoDatabase
import com.dominoparejas.app.data.repository.DominoRepository

class DominoApplication : Application() {
    val database: DominoDatabase by lazy { DominoDatabase.getInstance(this) }
    val repository: DominoRepository by lazy { DominoRepository(database) }
}
