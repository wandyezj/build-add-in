import SwiftUI
import WebKit

// NSViewRepresentable wrapper for WKWebView
struct WebView: NSViewRepresentable {
    let url: URL

    func makeNSView(context: Context) -> WKWebView {
        let webView = WKWebView()
        let request = URLRequest(url: url)
        webView.load(request)
        return webView
    }

    func updateNSView(_ nsView: WKWebView, context: Context) {
        // Leave empty for basic loading; used for dynamic URL updates
    }
}

// Main View displaying the WebView
struct ContentView: View {
    private let targetURL = URL(string: "https://wandyezj.github.io/build-add-in/edit.html")!
    
    var body: some View {
        VStack {
            WebView(url: targetURL)
                .frame(minWidth: 800, minHeight: 600)
        }
        .padding()
    }
}

#Preview {
    ContentView()
}





