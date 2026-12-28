import Foundation
import WebKit
import UniformTypeIdentifiers

final class Ficheiros: NSObject, WKURLSchemeHandler {
    private let raiz = Bundle.main.bundleURL.appendingPathComponent("www", isDirectory: true)

    func webView(_ webView: WKWebView, start tarefa: WKURLSchemeTask) {
        guard let url = tarefa.request.url else { return }
        let caminho = url.path.isEmpty || url.path == "/" ? "index.html" : String(url.path.dropFirst())
        let ficheiro = raiz.appendingPathComponent(caminho).standardizedFileURL
        guard ficheiro.path.hasPrefix(raiz.standardizedFileURL.path), let dados = try? Data(contentsOf: ficheiro) else {
            responder(tarefa, url: url, estado: 404, cabecalhos: [:], dados: Data())
            return
        }
        let tipo = UTType(filenameExtension: ficheiro.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        var cabecalhos = ["Content-Type": tipo.hasPrefix("text/") || tipo.contains("javascript") ? "\(tipo); charset=utf-8" : tipo,
                          "Accept-Ranges": "bytes"]
        // O leitor de som do iPhone pede os ficheiros aos bocados
        if let pedido = tarefa.request.value(forHTTPHeaderField: "Range"), pedido.hasPrefix("bytes="), !dados.isEmpty {
            let partes = pedido.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false)
            let inicio = min(max(Int(partes.first ?? "") ?? 0, 0), dados.count - 1)
            let fim = max(inicio, min(Int(partes.count > 1 ? partes[1] : "") ?? dados.count - 1, dados.count - 1))
            cabecalhos["Content-Range"] = "bytes \(inicio)-\(fim)/\(dados.count)"
            responder(tarefa, url: url, estado: 206, cabecalhos: cabecalhos, dados: dados.subdata(in: inicio..<(fim + 1)))
        } else {
            responder(tarefa, url: url, estado: 200, cabecalhos: cabecalhos, dados: dados)
        }
    }

    func webView(_ webView: WKWebView, stop tarefa: WKURLSchemeTask) {}

    private func responder(_ tarefa: WKURLSchemeTask, url: URL, estado: Int, cabecalhos: [String: String], dados: Data) {
        var todos = cabecalhos
        todos["Content-Length"] = String(dados.count)
        guard let resposta = HTTPURLResponse(url: url, statusCode: estado, httpVersion: "HTTP/1.1", headerFields: todos) else { return }
        tarefa.didReceive(resposta)
        tarefa.didReceive(dados)
        tarefa.didFinish()
    }
}
