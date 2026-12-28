import UIKit
import WebKit
import UserNotifications
import StoreKit

/// Liga a app web às funções do iPhone
@MainActor
final class Ponte: NSObject, WKScriptMessageHandlerWithReply, WKNavigationDelegate, WKUIDelegate {
    weak var web: WKWebView?
    private let produto = "pt.entremundos.completo"
    private var vigia: Task<Void, Never>?

    override init() {
        super.init()
        // Compras aprovadas mais tarde (por exemplo, pelos pais) ou reembolsos
        vigia = Task {
            for await resultado in Transaction.updates {
                if case .verified(let t) = resultado { await t.finish() }
            }
        }
    }

    func userContentController(_ controlador: WKUserContentController, didReceive mensagem: WKScriptMessage) async -> (Any?, String?) {
        guard let corpo = mensagem.body as? [String: Any], let acao = corpo["acao"] as? String else { return (nil, "pedido inválido") }
        switch acao {
        case "aparencia":
            UserDefaults.standard.set(corpo["modo"] as? String ?? "escuro", forKey: "aparencia")
            return (true, nil)
        case "vibrar":
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
            return (true, nil)
        case "partilhar":
            return (await partilhar(corpo), nil)
        case "lembrete":
            return (await ligarLembrete(hora: corpo["hora"] as? Int ?? 9, minuto: corpo["minuto"] as? Int ?? 0), nil)
        case "semLembrete":
            UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["diario"])
            return (true, nil)
        case "estado":
            return (await estado(), nil)
        case "comprar":
            await comprar()
            return (await estado(), nil)
        case "restaurar":
            try? await AppStore.sync()
            return (await estado(), nil)
        case "erro":
            registar(corpo["texto"] as? String ?? "")
            return (true, nil)
        default:
            return (nil, "ação desconhecida")
        }
    }

    private func registar(_ texto: String) {
        #if DEBUG
        let pasta = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let ficheiro = pasta.appendingPathComponent("registo.txt")
        let antes = (try? String(contentsOf: ficheiro, encoding: .utf8)) ?? ""
        try? (antes + texto + "\n").write(to: ficheiro, atomically: true, encoding: .utf8)
        #endif
    }

    // MARK: compra única

    private func estado() async -> [String: Any] {
        var comprado = false
        if case .verified(let t)? = await Transaction.currentEntitlement(for: produto), t.revocationDate == nil { comprado = true }
        let preco = (try? await Product.products(for: [produto]))?.first?.displayPrice ?? ""
        #if TESTE_ABERTO
        comprado = true // só nas versões de teste; nunca na versão enviada para a App Store
        #endif
        return ["comprado": comprado, "preco": preco]
    }

    private func comprar() async {
        guard let p = (try? await Product.products(for: [produto]))?.first,
              let compra = try? await p.purchase(),
              case .success(let resultado) = compra,
              case .verified(let t) = resultado else { return }
        await t.finish()
    }

    // MARK: lembrete diário

    private func ligarLembrete(hora: Int, minuto: Int) async -> Bool {
        let centro = UNUserNotificationCenter.current()
        guard (try? await centro.requestAuthorization(options: [.alert, .sound])) == true else { return false }
        let conteudo = UNMutableNotificationContent()
        conteudo.title = "Entre Mundos"
        conteudo.body = "Há um momento de calma à tua espera."
        conteudo.sound = .default
        var quando = DateComponents()
        quando.hour = hora
        quando.minute = minuto
        let gatilho = UNCalendarNotificationTrigger(dateMatching: quando, repeats: true)
        do {
            try await centro.add(UNNotificationRequest(identifier: "diario", content: conteudo, trigger: gatilho))
            return true
        } catch {
            return false
        }
    }

    // MARK: partilhar

    private var topo: UIViewController? {
        var c = web?.window?.rootViewController
        while let seguinte = c?.presentedViewController { c = seguinte }
        return c
    }

    private func partilhar(_ corpo: [String: Any]) async -> Bool {
        var itens: [Any] = []
        if let texto = corpo["texto"] as? String, !texto.isEmpty { itens.append(texto) }
        if let ligacao = corpo["url"] as? String, let url = URL(string: ligacao) { itens.append(url) }
        for f in corpo["ficheiros"] as? [[String: String]] ?? [] {
            guard let nome = f["nome"], let dados = Data(base64Encoded: f["dados"] ?? "") else { continue }
            let destino = FileManager.default.temporaryDirectory.appendingPathComponent((nome as NSString).lastPathComponent)
            if (try? dados.write(to: destino)) != nil { itens.append(destino) }
        }
        guard !itens.isEmpty, let topo else { return false }
        return await withCheckedContinuation { continuacao in
            let folha = UIActivityViewController(activityItems: itens, applicationActivities: nil)
            folha.popoverPresentationController?.sourceView = topo.view
            folha.completionWithItemsHandler = { _, feito, _, _ in continuacao.resume(returning: feito) }
            topo.present(folha, animated: true)
        }
    }

    // MARK: ligações externas (telefones de apoio, sites)

    func webView(_ webView: WKWebView, decidePolicyFor acao: WKNavigationAction, decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        guard let url = acao.request.url else { decisionHandler(.cancel); return }
        if ["app", "about", "blob"].contains(url.scheme ?? "") { decisionHandler(.allow); return }
        UIApplication.shared.open(url)
        decisionHandler(.cancel)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuracao: WKWebViewConfiguration, for acao: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = acao.request.url, url.scheme != "app" { UIApplication.shared.open(url) }
        return nil
    }

    // MARK: perguntas de confirmação e microfone

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage mensagem: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor () -> Void) {
        guard let topo else { completionHandler(); return }
        let alerta = UIAlertController(title: nil, message: mensagem, preferredStyle: .alert)
        alerta.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        topo.present(alerta, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage mensagem: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor (Bool) -> Void) {
        guard let topo else { completionHandler(false); return }
        let alerta = UIAlertController(title: nil, message: mensagem, preferredStyle: .alert)
        alerta.addAction(UIAlertAction(title: "Cancelar", style: .cancel) { _ in completionHandler(false) })
        alerta.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        topo.present(alerta, animated: true)
    }

    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origem: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping @MainActor (WKPermissionDecision) -> Void) {
        // O iPhone já pede autorização para o microfone
        decisionHandler(type == .microphone && origem.protocol == "app" ? .grant : .deny)
    }
}
