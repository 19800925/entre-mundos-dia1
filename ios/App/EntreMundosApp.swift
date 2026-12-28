import SwiftUI
import AVFoundation

@main
struct EntreMundosApp: App {
    /// "escuro" (por defeito), "claro" ou "auto" (segue o iPhone); escolhido nas Definições
    @AppStorage("aparencia") private var aparencia = "escuro"

    init() {
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)
    }

    var body: some Scene {
        WindowGroup {
            Ecra()
                .ignoresSafeArea()
                .background(Color("Fundo").ignoresSafeArea())
                .preferredColorScheme(aparencia == "claro" ? .light : aparencia == "auto" ? nil : .dark)
        }
    }
}
