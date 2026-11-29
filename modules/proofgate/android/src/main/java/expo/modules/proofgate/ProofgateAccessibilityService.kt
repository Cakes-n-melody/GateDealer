package expo.modules.gateinterceptor

import android.accessibilityservice.AccessibilityService
import android.content.Context
import android.content.Intent
import android.view.accessibility.AccessibilityEvent

class GateAccessibilityService : AccessibilityService() {

  private val blockedPackages = setOf(
    "com.instagram.android",
    "com.google.android.youtube",
    "com.pinterest"
  )

  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    if (event == null || event.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
      return
    }

    val currentPackage = event.packageName?.toString() ?: return

    if (blockedPackages.contains(currentPackage)) {
      val prefs = getSharedPreferences("GatePrefs", Context.MODE_PRIVATE)
      val expiry = prefs.getLong("scrollPassExpiry", 0L)
      val now = System.currentTimeMillis()

      if (now > expiry) {
        val launchIntent = packageManager.getLaunchIntentForPackage(applicationContext.packageName)
        launchIntent?.apply {
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
          putExtra("INTERCEPTED_APP", currentPackage)
          prefs.edit().putBoolean("wasIntercepted", true).apply()
          startActivity(this)
        }
      }
    }
  }

  override fun onInterrupt() {}
}