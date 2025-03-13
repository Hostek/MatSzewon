use tauri_plugin_dialog::DialogExt;

#[tauri::command]
#[allow(dead_code)]
pub async fn load_image_path(app: tauri::AppHandle) -> Result<String, String> {
    let (tx, rx) = tokio::sync::oneshot::channel();

    app.dialog()
        .file()
        .add_filter("Image", &["png", "jpg", "jpeg"])
        .pick_file(move |file_path| {
            let result = match file_path {
                Some(f) => f
                    .into_path()
                    .map_err(|e| format!("Path conversion failed: {}", e)),
                None => Err("No file selected".into()),
            };
            let _ = tx.send(result);
        });

    let file_path = rx
        .await
        .map_err(|_| "Dialog closed unexpectedly".to_string())??;

    // Convert PathBuf to string
    file_path
        .to_str()
        .map(|s| s.to_string())
        .ok_or_else(|| "Invalid file path: non-UTF-8 characters".into())
}
