use std::path::{Component, Path, PathBuf};
use tauri::{AppHandle, Manager};

#[tauri::command]
#[allow(dead_code)]
pub async fn copy_image(
    app: AppHandle,
    img_path: String,
    img_name: String,
) -> Result<String, String> {
    // Get app data directory
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|_| "App data directory not available".to_string())?;

    // Process img_name to remove any root components
    let img_name_path = Path::new(&img_name);
    let mut cleaned_components = Vec::new();

    for component in img_name_path.components() {
        match component {
            Component::Prefix(_) | Component::RootDir => continue,
            _ => cleaned_components.push(component),
        }
    }

    if cleaned_components.is_empty() {
        return Err("Invalid img_name: resulted in empty path".into());
    }

    // Build target path
    let mut target_path = app_data_dir.join("img");
    for component in cleaned_components {
        target_path.push(component);
    }

    // Create parent directories
    if let Some(parent) = target_path.parent() {
        tokio::fs::create_dir_all(&parent)
            .await
            .map_err(|e| format!("Failed to create directories: {}", e))?;
    }

    // Verify source file
    let source_path = PathBuf::from(&img_path);
    let source_metadata = tokio::fs::metadata(&source_path)
        .await
        .map_err(|e| format!("Source file error: {}", e))?;

    if !source_metadata.is_file() {
        return Err("Source path is not a file".into());
    }

    // Perform the copy
    tokio::fs::copy(&source_path, &target_path)
        .await
        .map_err(|e| format!("Failed to copy file: {}", e))?;

    // Return the new path as string
    target_path
        .to_str()
        .map(|s| s.to_string())
        .ok_or_else(|| "Invalid target path: non-UTF-8 characters".into())
}
