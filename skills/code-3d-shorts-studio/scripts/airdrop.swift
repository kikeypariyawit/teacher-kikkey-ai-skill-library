// Open the macOS AirDrop panel with the given files (someone at the Mac picks the receiving device).
// usage: swift airdrop.swift <file> [file ...]
import AppKit

final class Delegate: NSObject, NSSharingServiceDelegate {
    func sharingService(_ s: NSSharingService, didShareItems items: [Any]) { print("RESULT shared \(items.count) item(s)"); exit(0) }
    func sharingService(_ s: NSSharingService, didFailToShareItems items: [Any], error: Error) { print("RESULT failed: \(error.localizedDescription)"); exit(1) }
}
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let urls = CommandLine.arguments.dropFirst().map { URL(fileURLWithPath: $0) }
guard let svc = NSSharingService(named: .sendViaAirDrop) else { print("RESULT failed: AirDrop service unavailable"); exit(1) }
guard svc.canPerform(withItems: urls) else { print("RESULT failed: AirDrop cannot send these items (is AirDrop/Bluetooth/Wi-Fi on?)"); exit(1) }
let d = Delegate(); svc.delegate = d
app.activate(ignoringOtherApps: true)
svc.perform(withItems: urls)
print("STATUS AirDrop panel open — pick the iPhone on the Mac screen")
DispatchQueue.main.asyncAfter(deadline: .now() + 1800) { print("RESULT failed: nobody picked a device within 30 minutes"); exit(2) }
app.run()
