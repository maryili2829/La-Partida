package com.dominoparejas.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val DominoEmerald = Color(0xFF0F5E3B)
val DominoCobalt = Color(0xFF1E40AF)
val DominoIvory = Color(0xFFF8F7F4)
val DominoSurface = Color(0xFFFFFFFF)
val DominoSurfaceVariant = Color(0xFFEFEDE8)
val DominoInk = Color(0xFF18181B)
val DominoMuted = Color(0xFF52525B)
val DominoError = Color(0xFFB91C1C)

private val DominoColorScheme = lightColorScheme(
    primary = DominoEmerald,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFD6EFE2),
    onPrimaryContainer = Color(0xFF06331F),
    secondary = DominoCobalt,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFDBEAFE),
    onSecondaryContainer = Color(0xFF1E3A8A),
    background = DominoIvory,
    onBackground = DominoInk,
    surface = DominoSurface,
    onSurface = DominoInk,
    surfaceVariant = DominoSurfaceVariant,
    onSurfaceVariant = DominoMuted,
    error = DominoError,
    onError = Color.White
)

private val DominoTypography = Typography(
    displayLarge = TextStyle(fontSize = 48.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-1).sp),
    headlineMedium = TextStyle(fontSize = 24.sp, fontWeight = FontWeight.Bold),
    titleLarge = TextStyle(fontSize = 20.sp, fontWeight = FontWeight.SemiBold),
    titleMedium = TextStyle(fontSize = 16.sp, fontWeight = FontWeight.SemiBold),
    bodyLarge = TextStyle(fontSize = 16.sp, fontWeight = FontWeight.Normal),
    labelLarge = TextStyle(fontSize = 16.sp, fontWeight = FontWeight.Bold)
)

@Composable
fun DominoTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DominoColorScheme,
        typography = DominoTypography,
        content = content
    )
}
