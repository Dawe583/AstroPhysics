// TODO: vyzaduje Mac + Xcode 16 + Apple Developer pro build/TestFlight.
import Foundation
import SwiftData

// Parita s webem: Week (webapp/src/lib/types.ts) + seedWeeks (store/useDashboard.ts).
enum StudyStatus: String, Codable, CaseIterable {
    case todo = "todo"
    case inProgress = "in-progress"
    case done = "done"
}

@Model
final class Study {
    @Attribute(.unique) var id: Int
    var number: String
    var title: String
    var topic: String
    var goal: String
    var statusRaw: String

    var status: StudyStatus {
        get { StudyStatus(rawValue: statusRaw) ?? .todo }
        set { statusRaw = newValue.rawValue }
    }

    init(id: Int, number: String, title: String, topic: String, goal: String, status: StudyStatus = .todo) {
        self.id = id
        self.number = number
        self.title = title
        self.topic = topic
        self.goal = goal
        self.statusRaw = status.rawValue
    }
}

extension Study {
    static var seed: [Study] {
        [
            Study(id: 1, number: "01", title: "Diagnostika a nastroje", topic: "Uvod do planu a toolkitu (Python, LaTeX, Git).", goal: "Rozjet repozitar a poznamkovy system."),
            Study(id: 2, number: "02", title: "Funkce a komplexni cisla", topic: "Realne funkce, limity, komplexni rovina.", goal: "Komplexni cisla a Taylorovy rady."),
            Study(id: 3, number: "03", title: "Derivace a integraly", topic: "Parcialni derivace, gradient, integraly.", goal: "Klicove integraly + numerika."),
            Study(id: 4, number: "04", title: "Linearni algebra", topic: "Vektory, matice, vlastni cisla.", goal: "SVD na astrodata."),
            Study(id: 5, number: "05", title: "ODE a dynamicke systemy", topic: "Diferencialni rovnice, fazove portrety.", goal: "Harmonicky oscilator (RK4)."),
            Study(id: 6, number: "06", title: "Pravdepodobnost a nejistoty", topic: "Bayes, chyby mereni, Monte Carlo.", goal: "Monte Carlo propagace nejistot."),
            Study(id: 7, number: "07", title: "Newtonova mechanika", topic: "Sila, prace, energie, moment hybnosti.", goal: "Pohyb soustavy + simulace."),
            Study(id: 8, number: "08", title: "Lagrange a orbity", topic: "Lagrange, Kepler, dvojite soustavy.", goal: "Integrator orbity + efemeridy."),
            Study(id: 9, number: "09", title: "Elektromagnetismus", topic: "Maxwellovy rovnice, vlny, polarizace.", goal: "Intenzita zareni dipolu."),
            Study(id: 10, number: "10", title: "Termodynamika", topic: "Entropie, statistika, cerne teleso.", goal: "Planckuv zakon vs pozorovani."),
            Study(id: 11, number: "11", title: "QM a specialni relativita", topic: "Vlnove funkce, Lorentzova transformace.", goal: "Castice v potencialu."),
            Study(id: 12, number: "12", title: "Astrodata mini-projekt", topic: "Pipeline: stazeni, cisteni, analyza.", goal: "Mini-projekt + prezentace."),
        ]
    }
}
