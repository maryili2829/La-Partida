package com.dominoparejas.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.dominoparejas.app.ui.navigation.DominoNavHost
import com.dominoparejas.app.ui.theme.DominoTheme
import com.dominoparejas.app.ui.viewmodel.DominoViewModelFactory

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val app = application as DominoApplication
        val factory = DominoViewModelFactory(app.repository)

        setContent {
            DominoTheme {
                DominoNavHost(factory = factory)
            }
        }
    }
}
