import Foundation
import WebKit

// Only the main bundled game can open a room. Keep the ephemeral socket
// separate from the power bridge and the local asset loader. The service
// URL is never loaded in the web view. All delegate calls run on main.
final class RoomLink: NSObject, WKScriptMessageHandler, URLSessionWebSocketDelegate, @unchecked Sendable {
    weak var browser: WKWebView?
    private var session: URLSession?
    private var connection: URLSessionWebSocketTask?
    private var generation = 0
    private var pending = 0
    private let version = "pelagic.group.v1"

    private func notify(_ type: String, _ text: String = "") {
        let data: [String:Any] = ["generation":generation,"type":type,"text":text]
        browser?.callAsyncJavaScript("globalThis.pelagicRoomEvent?.(event)", arguments:["event":data],
                                     in:nil,in:.page,completionHandler:nil)
    }

    func stop(_ signal: Bool = false) {
        if signal { notify("error") }
        let old = connection
        connection = nil
        old?.cancel(with:.normalClosure,reason:nil)
        session?.invalidateAndCancel()
        session = nil
        pending = 0
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let origin = message.frameInfo.request.url,
              BundlePath.local(origin), origin.path == "/index.html", message.webView === browser,
              let body = message.body as? [String:Any], let op = body["op"] as? String,
              let id = body["generation"] as? Int else { return }
        if op == "open" {
            stop()
            generation = id
            guard let raw = body["url"] as? String, let url = RoomEndpoint.parse(raw,testing:Run.qa)
            else { notify("error"); return }
            let config = URLSessionConfiguration.ephemeral
            config.httpCookieStorage = nil
            config.urlCredentialStorage = nil
            config.urlCache = nil
            config.timeoutIntervalForRequest = 15
            let client = URLSession(configuration:config,delegate:self,delegateQueue:.main)
            var request = URLRequest(url:url)
            request.setValue("pelagic://game",forHTTPHeaderField:"Origin")
            request.setValue(version,forHTTPHeaderField:"Sec-WebSocket-Protocol")
            let socket = client.webSocketTask(with:request)
            socket.maximumMessageSize = 4096
            session = client
            connection = socket
            socket.resume()
            return
        }
        guard generation == id else { return }
        if op == "close" { stop(); return }
        guard op == "send", let socket = connection,
              let text = body["text"] as? String, text.utf8.count <= 512, pending < 20
        else { stop(true); return }
        pending += 1
        socket.send(.string(text)) { [weak self,weak socket] error in
            DispatchQueue.main.async {
                guard let self, let socket, self.connection === socket else { return }
                self.pending -= 1
                if error != nil { self.stop(true) }
            }
        }
    }

    private func listen(_ socket: URLSessionWebSocketTask) {
        socket.receive { [weak self,weak socket] result in
            DispatchQueue.main.async {
                guard let self, let socket, self.connection === socket else { return }
                guard case .success(.string(let text)) = result, text.utf8.count <= 4096
                else { self.stop(true); return }
                self.notify("message",text)
                self.listen(socket)
            }
        }
    }

    func urlSession(_ session: URLSession, webSocketTask socket: URLSessionWebSocketTask, didOpenWithProtocol protocolName: String?) {
        guard connection === socket else { return }
        guard protocolName == version else { stop(true);return }
        notify("open")
        listen(socket)
    }
    func urlSession(_ session: URLSession, webSocketTask socket: URLSessionWebSocketTask,
                    didCloseWith closeCode: URLSessionWebSocketTask.CloseCode, reason: Data?) {
        if connection === socket { stop(true) }
    }
    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        if connection === task { stop(true) }
    }
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}
