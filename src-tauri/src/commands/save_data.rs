use tauri_plugin_dialog::{DialogExt, Error};
use tokio::sync::oneshot;

#[tauri::command]
#[allow(dead_code)]
// [gen-types-x] save_data void data:string default_name?:string
pub async fn save_data(
    app: tauri::AppHandle,
    data: String,
    default_name: Option<String>,
) -> Result<(), String> {
    let (tx, rx) = oneshot::channel();

    let mut dialog = app.dialog().file().add_filter("All Files", &["*"]);

    if let Some(name) = default_name {
        dialog = dialog.set_file_name(&name);
    }

    dialog.save_file(move |file_path| {
        let result = match file_path {
            // Convert FilePath to PathBuf explicitly
            Some(f) => {
                Ok(f.into_path()).map_err(|e: Error| format!("Path conversion failed: {}", e))
            }
            None => Err("No file selected".into()),
        };
        let _ = tx.send(result);
    });

    let file_path = rx
        .await
        .map_err(|_| "Dialog closed unexpectedly".to_string())??
        .map_err(|e| format!("Path conversion failed: {}", e))?;

    tokio::fs::write(&file_path, data)
        .await
        .map_err(|e| format!("Failed to write file: {}", e))?;

    Ok(())
}
