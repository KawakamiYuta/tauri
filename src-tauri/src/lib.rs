use chrono::NaiveDateTime;
use std::collections::HashMap;
#[derive(Serialize, Deserialize, Clone)]
struct DailyWorkSummary {
    project: String,
    daily: HashMap<String, i64>, // date(YYYY-MM-DD) -> seconds
}

#[tauri::command]
fn get_daily_work_summary(state: State<AppState>, project: String) -> DailyWorkSummary {
    let records = state.work_records.lock().unwrap();
    let mut daily: HashMap<String, i64> = HashMap::new();
    for r in records.iter().filter(|r| r.project == project) {
        let date = chrono::NaiveDateTime::from_timestamp_opt(r.start / 1000, 0)
            .map(|dt| dt.date().to_string())
            .unwrap_or_else(|| "unknown".to_string());
        let duration = (r.end - r.start) / 1000;
        *daily.entry(date).or_insert(0) += duration;
    }
    DailyWorkSummary { project, daily }
}
// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
fn sample() -> String {
    format!("sample!")
}

// --- 作業時間・ToDo管理API ---

use std::sync::Mutex;
use tauri::State;
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize, Clone)]
struct WorkRecord {
    project: String,
    start: i64,
    end: i64,
}

#[derive(Serialize, Deserialize, Clone)]
struct TodoItem {
    title: String,
    done: bool,
}

#[derive(Default)]
struct AppState {
    work_records: Mutex<Vec<WorkRecord>>,
    todos: Mutex<std::collections::HashMap<String, Vec<TodoItem>>>,
}

#[tauri::command]
fn add_work_record(state: State<AppState>, project: String, start: i64, end: i64) {
    let mut records = state.work_records.lock().unwrap();
    records.push(WorkRecord { project, start, end });
}

#[tauri::command]
fn get_work_records(state: State<AppState>, project: String) -> Vec<WorkRecord> {
    let records = state.work_records.lock().unwrap();
    records.iter().filter(|r| r.project == project).cloned().collect()
}

#[tauri::command]
fn add_todo(state: State<AppState>, project: String, title: String) {
    let mut todos = state.todos.lock().unwrap();
    let entry = todos.entry(project).or_insert_with(Vec::new);
    entry.push(TodoItem { title, done: false });
}

#[tauri::command]
fn get_todos(state: State<AppState>, project: String) -> Vec<TodoItem> {
    let todos = state.todos.lock().unwrap();
    todos.get(&project).cloned().unwrap_or_default()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState::default())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            sample,
            add_work_record,
            get_work_records,
            add_todo,
            get_todos,
            get_daily_work_summary
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
