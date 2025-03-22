use base64::{engine::general_purpose, Engine as _};
use serde_json::{Map, Value};
use tauri::Manager;
use tauri_plugin_dialog::{DialogExt, Error};
use tokio::sync::oneshot;
use walkdir::WalkDir;

#[tauri::command]
#[allow(dead_code)]
pub async fn backup_images(app: tauri::AppHandle) -> Result<String, String> {
    let (tx, rx) = oneshot::channel();

    let dialog = app
        .dialog()
        .file()
        .add_filter("All Files", &["*"])
        .set_file_name("images_backup.json");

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

    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("App Data Dir Failed: {}", e))?;

    let mut json_map = Map::new();

    // Recursive directory walker
    for entry in WalkDir::new(&app_data_dir) {
        let entry = entry.map_err(|e| format!("Directory walk error: {}", e))?;
        let path = entry.path();

        if path.is_file() {
            if let Some(ext) = path.extension().and_then(|s| s.to_str()) {
                let ext_lower = ext.to_lowercase();
                if matches!(ext_lower.as_str(), "png" | "jpg" | "jpeg") {
                    let relative_path = path
                        .strip_prefix(&app_data_dir)
                        .map_err(|e| format!("Path stripping failed: {}", e))?;

                    let components: Vec<&str> =
                        relative_path.iter().filter_map(|c| c.to_str()).collect();

                    let mut current_map = &mut json_map;

                    // Traverse through path components
                    for (i, component) in components.iter().enumerate() {
                        if i == components.len() - 1 {
                            // Last component is the file name
                            let file_data = std::fs::read(path)
                                .map_err(|e| format!("Failed to read file: {}", e))?;

                            let base64_str = general_purpose::STANDARD.encode(&file_data);
                            current_map.insert(component.to_string(), Value::String(base64_str));
                        } else {
                            // Directory component
                            let entry = current_map
                                .entry(component.to_string())
                                .or_insert(Value::Object(Map::new()));

                            if let Value::Object(nested_map) = entry {
                                current_map = nested_map;
                            } else {
                                return Err(format!("Path conflict at: {}", component));
                            }
                        }
                    }
                }
            }
        }
    }

    // Create the final JSON structure
    let json_value = Value::Object(json_map);
    let json_string = serde_json::to_string_pretty(&json_value)
        .map_err(|e| format!("JSON serialization failed: {}", e))?;

    // Save to backup.json in app data directory
    // let backup_path = app_data_dir.join("backup.json");
    // std::fs::write(&backup_path, &json_string)
    //     .map_err(|e| format!("Failed to write backup file: {}", e))?;

    tokio::fs::write(&file_path, &json_string)
        .await
        .map_err(|e| format!("Failed to write file: {}", e))?;

    Ok(json_string)
}
