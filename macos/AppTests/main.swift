import Foundation

do {
    try WrapperSelfTests.run()
} catch {
    fputs("AstroLab wrapper self-test failed: \(error)\n", stderr)
    exit(1)
}
