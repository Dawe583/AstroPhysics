import WidgetKit
import SwiftUI

@main
struct StringLabWidgetBundle: WidgetBundle {
    var body: some Widget {
        FormulaOfDayWidget()
        AnchorNumbersWidget()
    }
}
