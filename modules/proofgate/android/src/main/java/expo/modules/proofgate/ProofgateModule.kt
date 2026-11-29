package expo.modules.proofgate

import android.content.Context
import android.content.Intent
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ProofgateModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("Proofgate")

    Function("setPassExpiry") { expiryMs: Double ->
      val ctx = appContext.reactContext
      if (ctx != null) {
        val prefs = ctx.getSharedPreferences("ProofgatePrefs", Context.MODE_PRIVATE)
        prefs.edit().putLong("expiry_ms", expiryMs.toLong()).apply()
      }
      true
    }

    Function("setExpiry") { expiryMs: Double ->
      val ctx = appContext.reactContext
      if (ctx != null) {
        val prefs = ctx.getSharedPreferences("ProofgatePrefs", Context.MODE_PRIVATE)
        prefs.edit().putLong("expiry_ms", expiryMs.toLong()).apply()
      }
      true
    }

    Function("openAccessibilitySettings") {
      val ctx = appContext.reactContext
      if (ctx != null) {
        val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        ctx.startActivity(intent)
      }
      true
    }

    Function("openSettings") {
      val ctx = appContext.reactContext
      if (ctx != null) {
        val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        ctx.startActivity(intent)
      }
      true
    }
  }
}
