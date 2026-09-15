// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import Foundation
import SwiftData

// Parita s webem: Observation + ObsResult (webapp/src/lib/research/types.ts).
enum ObsResult: String, Codable, CaseIterable {
    case uspech = "úspěch"
    case castecne = "částečně"
    case neuspech = "neúspěch"
}

@Model
final class ObsLog {
    @Attribute(.unique) var id: String
    var date: String
    var object: String
    var telescope: String
    var conditions: String
    var resultRaw: String
    var note: String?

    var result: ObsResult {
        get { ObsResult(rawValue: resultRaw) ?? .uspech }
        set { resultRaw = newValue.rawValue }
    }

    init(id: String = UUID().uuidString, date: String, object: String,
         telescope: String, conditions: String, result: ObsResult = .uspech, note: String? = nil) {
        self.id = id
        self.date = date
        self.object = object
        self.telescope = telescope
        self.conditions = conditions
        self.resultRaw = result.rawValue
        self.note = note
    }
}
