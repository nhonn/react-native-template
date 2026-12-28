import DeclaredAgeRange
import ExpoModulesCore

public class AgeSignalModule: Module {
  public func definition() -> ModuleDefinition {
    Name("AgeSignal")

    // Resolves with the lowest age in the person's range, or nil when there is no signal.
    // Errors are dropped, not logged: they must not reach a crash reporter.
    AsyncFunction("getLowestAgeAsync") { () -> Int? in
      guard #available(iOS 26.2, *) else {
        return nil
      }

      do {
        // The request can show a system prompt, so it is made only where a
        // regulation applies to this person.
        guard try await AgeRangeService.shared.isEligibleForAgeFeatures else {
          return nil
        }

        let viewController: UIViewController? = await MainActor.run { [appContext] in
          appContext?.utilities?.currentViewController()
        }
        guard let viewController else {
          return nil
        }

        let response = try await AgeRangeService.shared.requestAgeRange(ageGates: 13, 16, 18, in: viewController)
        guard case .sharing(let range) = response else {
          return nil
        }
        // Apple reports the youngest range, below the first gate, without a lower bound.
        return range.lowerBound ?? 0
      } catch {
        return nil
      }
    }
  }
}
