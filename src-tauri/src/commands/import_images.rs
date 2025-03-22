use base64::{engine::general_purpose, Engine as _};
use serde_json::{Map, Value};
use std::path::Path;
use tauri::Manager;
use tauri_plugin_dialog::DialogExt;

#[tauri::command]
#[allow(dead_code)]
pub async fn import_images(app: tauri::AppHandle) -> Result<(), String> {
    // Get JSON file through file dialog
    let (tx, rx) = tokio::sync::oneshot::channel();

    app.dialog()
        .file()
        .add_filter("JSON", &["json"])
        .pick_file(move |file_path| {
            let result = match file_path {
                Some(f) => f
                    .into_path()
                    .map_err(|e| format!("Path conversion failed: {}", e)),
                None => Err("No file selected".into()),
            };
            let _ = tx.send(result);
        });

    let json_path = rx
        .await
        .map_err(|_| "Dialog closed unexpectedly".to_string())??;

    // Read and parse JSON
    let json_content = std::fs::read_to_string(&json_path)
        .map_err(|e| format!("Failed to read JSON file: {}", e))?;

    let json_value: Value =
        serde_json::from_str(&json_content).map_err(|e| format!("JSON parsing failed: {}", e))?;

    let json_map = json_value
        .as_object()
        .ok_or("Root JSON value is not an object")?;

    // Get target directory
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("App Data Dir Failed: {}", e))?;

    // let target_dir = app_data_dir.join("img");
    let target_dir = app_data_dir;

    // Process JSON structure recursively
    process_json_structure(&target_dir, json_map)?;

    Ok(())
}

fn process_json_structure(base_path: &Path, map: &Map<String, Value>) -> Result<(), String> {
    for (key, value) in map {
        let full_path = base_path.join(key);

        match value {
            Value::Object(nested_map) => {
                // Create directory and recurse
                std::fs::create_dir_all(&full_path).map_err(|e| {
                    format!("Failed to create directory {}: {}", full_path.display(), e)
                })?;

                process_json_structure(&full_path, nested_map)?;
            }
            Value::String(base64_str) => {
                // Decode and write file
                let decoded = general_purpose::STANDARD
                    .decode(base64_str)
                    .map_err(|e| format!("Base64 decode failed for {}: {}", key, e))?;

                std::fs::write(&full_path, decoded)
                    .map_err(|e| format!("Failed to write file {}: {}", full_path.display(), e))?;
            }
            _ => return Err(format!("Invalid JSON type for key {}", key)),
        }
    }
    Ok(())
}
