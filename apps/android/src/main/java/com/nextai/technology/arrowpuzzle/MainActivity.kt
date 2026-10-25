package com.nextai.technology.arrowpuzzle

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import com.nextai.technology.arrowpuzzle.ui.NextAiArrowPuzzleApp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            NextAiArrowPuzzleApp()
        }
    }
}
