// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import Foundation
import SwiftData

// Parita s webem: Task + TaskStatus + taskKanban() (webapp/src/lib/types.ts).
// TaskItem aby nekolidovalo se Swift.Concurrency.Task.
enum TaskStatus: String, Codable, CaseIterable {
    case todo, doing, done
}

@Model
final class TaskItem {
    @Attribute(.unique) var id: String
    var title: String
    var done: Bool
    var priorityRaw: String
    var statusRaw: String?
    var weekId: Int?
    var projectId: String?
    var dueISO: String?

    var priority: Priority {
        get { Priority(rawValue: priorityRaw) ?? .medium }
        set { priorityRaw = newValue.rawValue }
    }
    var kanban: TaskStatus {
        if let r = statusRaw, let s = TaskStatus(rawValue: r) { return s }
        return done ? .done : .todo
    }

    init(id: String = UUID().uuidString, title: String, done: Bool = false,
         priority: Priority = .medium, status: TaskStatus? = nil,
         weekId: Int? = nil, projectId: String? = nil, dueISO: String? = nil) {
        self.id = id
        self.title = title
        self.done = done
        self.priorityRaw = priority.rawValue
        self.statusRaw = status?.rawValue
        self.weekId = weekId
        self.projectId = projectId
        self.dueISO = dueISO
    }
}
