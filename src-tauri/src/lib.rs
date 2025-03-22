// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod commands;
use crate::commands::backup_images::backup_images;
use crate::commands::copy_image::copy_image;
use crate::commands::import_images::import_images;
use crate::commands::load_data::load_data;
use crate::commands::load_image_path::load_image_path;
use crate::commands::load_problem::load_problem;
use crate::commands::load_students_list::load_students_list;
use crate::commands::load_tex::load_tex;
use crate::commands::save_data::save_data;

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            load_data,
            save_data,
            load_tex,
            load_problem,
            load_image_path,
            copy_image,
            load_students_list,
            backup_images,
            import_images
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
