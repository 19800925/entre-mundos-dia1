import SwiftUI
import WebKit

/// A app web, guardada dentro da aplicação e servida pelo endereço app://local/
struct Ecra: UIViewRepresentable {
    func makeCoordinator() -> Ponte { Ponte() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(Ficheiros(), forURLScheme: "app")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.addScriptMessageHandler(context.coordinator, contentWorld: .page, name: "em")

        var rota = ""
        #if DEBUG
        // Só nas compilações de teste: abre num ecrã e regista os erros, para as capturas automáticas
        let args = ProcessInfo.processInfo.arguments
        if let i = args.firstIndex(of: "-rota"), i + 1 < args.count {
            rota = args[i + 1]
            let guiao = """
            localStorage.setItem('entreMundos.boasVindas.v1','visto');localStorage.setItem('entreMundos.somAbertura.v1','nao');
            const registo = (t) => window.webkit.messageHandlers.em.postMessage({acao:'erro', texto:String(t)});
            window.addEventListener('error', (e) => registo('ERRO ' + e.message + ' ' + e.filename + ':' + e.lineno));
            window.addEventListener('unhandledrejection', (e) => registo('ERRO ' + e.reason));
            window.addEventListener('load', () => setTimeout(() => registo('carregou ' + location.hash + ' nativo=' + document.body.classList.contains('nativo') + ' letras=' + document.fonts.check('16px Cinzel')), 2500));
            """
            config.userContentController.addUserScript(WKUserScript(source: guiao, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        #endif

        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        web.uiDelegate = context.coordinator
        web.isOpaque = false
        web.backgroundColor = UIColor(named: "Fundo")
        web.scrollView.backgroundColor = UIColor(named: "Fundo")
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        context.coordinator.web = web
        web.load(URLRequest(url: URL(string: "app://local/index.html\(rota)")!))
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
