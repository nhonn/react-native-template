package expo.modules.agesignal

import com.google.android.gms.tasks.Task
import com.google.android.play.agesignals.AgeSignalsAccessRequest
import com.google.android.play.agesignals.AgeSignalsManagerFactory
import com.google.android.play.agesignals.AgeSignalsRequest
import com.google.android.play.agesignals.ApplicableAgeFeaturesRequest
import com.google.android.play.agesignals.model.AgeSignalsStatus
import com.google.android.play.agesignals.model.ApplicableAgeFeature
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException
import kotlinx.coroutines.suspendCancellableCoroutine

class AgeSignalModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AgeSignal")

    // Resolves with the lowest age in the person's range, or null when there is no signal.
    // Errors are dropped, not logged: they must not reach a crash reporter.
    AsyncFunction("getLowestAgeAsync") Coroutine { ->
      try {
        requestLowestAge()
      } catch (_: Exception) {
        null
      }
    }
  }

  private suspend fun requestLowestAge(): Int? {
    val context = appContext.reactContext?.applicationContext ?: return null
    val manager = AgeSignalsManagerFactory.create(context)

    // Outside the regions where sharing is mandatory, the access request below
    // can show Play's own prompt, so stop here for everyone else.
    val features = manager.getApplicableAgeFeatures(ApplicableAgeFeaturesRequest.builder().build()).await().features()
    if (ApplicableAgeFeature.MANDATORY_SHARING !in features) {
      return null
    }

    val activity = appContext.currentActivity ?: return null
    val access = manager.requestAgeSignalsAccess(AgeSignalsAccessRequest.builder().setActivity(activity).build()).await()
    if (access.ageSignalsStatus() != AgeSignalsStatus.SHARED) {
      return null
    }

    val signals = manager.checkAgeSignals(AgeSignalsRequest.builder().build()).await()
    return signals.ageLower() ?: signals.ageUpper()?.let { 0 }
  }
}

private suspend fun <T> Task<T>.await(): T = suspendCancellableCoroutine { continuation ->
  addOnSuccessListener { continuation.resume(it) }
  addOnFailureListener { continuation.resumeWithException(it) }
  addOnCanceledListener { continuation.cancel() }
}
