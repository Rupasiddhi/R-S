// රූපසිද්ධි — Windows / macOS / Linux ඇප් එක (Tauri). වෙබ් ගොනු (www) ඇප් එක ඇතුළේම ඇති නිසා offline ක්‍රියා කරයි.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())   // බාහිර සබැඳි පද්ධතියේ browser එකෙන් විවෘත වීමට
        .run(tauri::generate_context!())
        .expect("error while running Rupasiddhi");
}
