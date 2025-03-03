use crate::commands::models::Problem;
use serde::{Deserialize, Serialize};
use tauri_plugin_dialog::DialogExt;

#[derive(Debug, Serialize, Deserialize)]
struct ProblemsData {
    problems: Vec<Problem>,
}

#[tauri::command]
pub async fn load_problems(app: tauri::AppHandle) -> Result<Vec<Problem>, String> {
    // Use a channel to bridge the callback-based API with async/await
    let (tx, rx) = tokio::sync::oneshot::channel();

    app.dialog()
        .file()
        .add_filter("JSON", &["json"])
        .pick_file(move |file_path| {
            // <-- Add closure argument
            let result = match file_path {
                Some(f) => f
                    .into_path()
                    .map_err(|e| format!("Path conversion failed: {}", e)),
                None => Err("No file selected".into()),
            };
            let _ = tx.send(result); // Send result through channel
        });

    // Wait for the dialog result
    let file_path = rx
        .await
        .map_err(|_| "Dialog closed unexpectedly".to_string())??;

    // Rest of your file reading logic...
    let file_content =
        std::fs::read_to_string(&file_path).map_err(|e| format!("Failed to read file: {}", e))?;

    let problems_data: ProblemsData =
        serde_json::from_str(&file_content).map_err(|e| format!("Failed to parse JSON: {}", e))?;

    Ok(problems_data.problems)
}
