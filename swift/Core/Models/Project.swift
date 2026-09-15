// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import Foundation
import SwiftData

// Parita s webem: Project + ProjectStatus + Priority (webapp/src/lib/types.ts).
enum ProjectStatus: String, Codable, CaseIterable {
    case planned, active, completed, paused
}

enum Priority: String, Codable, CaseIterable {
    case low, medium, high
}

@Model
final class Project {
    @Attribute(.unique) var id: String
    var number: String
    var name: String
    var desc: String
    var statusRaw: String
    var priorityRaw: String
    var progress: Double
    var tags: [String]

    var status: ProjectStatus {
        get { ProjectStatus(rawValue: statusRaw) ?? .planned }
        set { statusRaw = newValue.rawValue }
    }
    var priority: Priority {
        get { Priority(rawValue: priorityRaw) ?? .medium }
        set { priorityRaw = newValue.rawValue }
    }

    init(id: String = UUID().uuidString, number: String, name: String, desc: String,
         status: ProjectStatus = .planned, priority: Priority = .medium,
         progress: Double = 0, tags: [String] = []) {
        self.id = id
        self.number = number
        self.name = name
        self.desc = desc
        self.statusRaw = status.rawValue
        self.priorityRaw = priority.rawValue
        self.progress = progress
        self.tags = tags
    }
}
