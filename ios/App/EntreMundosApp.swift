import SwiftUI
import AVFoundation

@main
struct EntreMundosApp: App {
    init() {
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)
    }

    var body: some Scene {
        WindowGroup {
            Ecra()
                .ignoresSafeArea()
                .background(Color("Fundo").ignoresSafeArea())
                .preferredColorScheme(.dark)
        }
    }
}
