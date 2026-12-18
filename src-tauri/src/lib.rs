//! DroidROM Web Hub native app: a Tauri 2 window around the bundled website (`dist-native`).
//!
//! The app itself has no custom commands. The only plugin is `opener`, used to send external
//! links (ROM downloads, GitHub releases, documentation) to the system browser instead of
//! navigating the app window away from the site.

use tauri::{
    plugin::{Builder as PluginBuilder, TauriPlugin},
    Manager, Runtime, Url,
};
use tauri_plugin_opener::OpenerExt;

/// True for URLs that belong to the app itself (the bundled site and Tauri's internal schemes).
fn is_app_url(url: &Url) -> bool {
    match url.scheme() {
        // macOS / Linux serve the bundled site from tauri://localhost.
        "tauri" | "asset" | "ipc" | "about" | "data" | "blob" => true,
        // Windows and Android serve it from http(s)://tauri.localhost.
        "http" | "https" => match url.host_str() {
            Some("tauri.localhost") | Some("ipc.localhost") | Some("asset.localhost") => true,
            // `tauri dev` loads the Vite dev server (devUrl) from localhost.
            Some("localhost") | Some("127.0.0.1") => cfg!(debug_assertions),
            _ => false,
        },
        _ => false,
    }
}

/// The URL to hand to the system browser for an external navigation: https as is, http upgraded
/// to https (the opener capability only allows https), anything else (file:, custom schemes) none.
fn browser_url(url: &Url) -> Option<String> {
    match url.scheme() {
        "https" => Some(url.to_string()),
        "http" => {
            let mut upgraded = url.clone();
            upgraded.set_scheme("https").ok()?;
            Some(upgraded.to_string())
        }
        _ => None,
    }
}

/// Keeps the window on the bundled site: an http(s) navigation to any other origin (a link the
/// front end's click handler did not catch) is opened in the system browser instead, over https,
/// and every other external navigation (file:, custom schemes) is blocked.
fn external_links<R: Runtime>() -> TauriPlugin<R> {
    PluginBuilder::new("external-links")
        .on_navigation(|webview, url| {
            if is_app_url(url) {
                return true;
            }
            if let Some(target) = browser_url(url) {
                if let Err(err) = webview.app_handle().opener().open_url(target, None::<&str>) {
                    eprintln!("could not open {url} in the system browser: {err}");
                }
            }
            false
        })
        .build()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(external_links())
        .run(tauri::generate_context!())
        .expect("error while running DroidROM Web Hub");
}

#[cfg(test)]
mod tests {
    use super::{browser_url, is_app_url};
    use tauri::Url;

    fn app(u: &str) -> bool {
        is_app_url(&Url::parse(u).unwrap())
    }

    #[test]
    fn bundled_site_is_internal() {
        assert!(app("tauri://localhost/"));
        assert!(app("http://tauri.localhost/index.html"));
        assert!(app("https://tauri.localhost/assets/x.js"));
    }

    #[test]
    fn other_sites_are_external() {
        assert!(!app("https://github.com/tahmidgaming700/lineageos-web-hub/releases"));
        assert!(!app("https://tauri.localhost.example.com/"));
        assert!(!app("file:///etc/passwd"));
        assert!(!app("mailto:someone@example.com"));
    }

    #[test]
    fn external_links_open_over_https() {
        let b = |u: &str| browser_url(&Url::parse(u).unwrap());
        assert_eq!(b("https://github.com/x").as_deref(), Some("https://github.com/x"));
        assert_eq!(b("http://example.org/a?b=1").as_deref(), Some("https://example.org/a?b=1"));
        assert_eq!(b("file:///etc/passwd"), None);
        assert_eq!(b("mailto:someone@example.com"), None);
    }
}
