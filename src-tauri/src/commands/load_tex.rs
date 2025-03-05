use tauri_plugin_dialog::DialogExt;

#[tauri::command]
#[allow(dead_code)]
// [gen-types-x] load_tex string
pub async fn load_tex(app: tauri::AppHandle) -> Result<String, String> {
    let (tx, rx) = tokio::sync::oneshot::channel();

    app.dialog()
        .file()
        .add_filter("tex", &["tex"])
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

    let file_content =
        std::fs::read_to_string(&file_path).map_err(|e| format!("Failed to read file: {}", e))?;

    Ok(file_content)
}
