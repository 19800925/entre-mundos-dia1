import SwiftUI
import AVFoundation

@main
struct EntreMundosApp: App {
    /// "escuro" (por defeito) ou "claro"; escolhido nas Definições
    @AppStorage("aparencia") private var aparencia = "escuro"

    init() {
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)
    }

    var body: some Scene {
        WindowGroup {
            Ecra()
                .ignoresSafeArea()
                .background(Color("Fundo").ignoresSafeArea())
                .preferredColorScheme(aparencia == "claro" ? .light : .dark)
        }
    }
}
