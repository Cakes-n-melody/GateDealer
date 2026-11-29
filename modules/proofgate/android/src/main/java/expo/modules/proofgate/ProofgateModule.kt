package expo.modules.proofgate

import android.content.Context
import android.content.Intent
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ProofgateModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("Proofgate")

    Function("setPassExpiry") { expiryMs: Double =>
      val context = appContext.reactContext ?: return@Function
      val prefs = context.getSharedPreferences("GatePrefs", context.MODE_PRIVATE)      
      prefs.edit().putLong("scrollPassExpiry",expiryMs.toLong()).apply()
    }

    Function("openAccessibilitySettings") {
      val context = appContext.reactContext ?; return@Function
      val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
        flags = Intent.FLAG_ACTIVITY_NEW_TASK
      }
    }
  } 
}
