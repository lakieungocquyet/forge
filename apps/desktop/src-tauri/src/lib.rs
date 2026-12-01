use sysinfo::{System, Disks};
use std::sync::Mutex;
use std::{thread, time::Duration};
use serde::Serialize;
use tauri::{LogicalSize, Manager, State};

struct AppSystem(Mutex<System>);

#[derive(Serialize)]
struct DiskInfo {
    name: String,
    used: u64,
    total: u64,
    percent: f32,
}

#[tauri::command]
async fn get_memory_info(state: State<'_, AppSystem>) -> Result<(u64, u64), String> {
    let mut sys = state.0.lock().map_err(|e| e.to_string())?;
    sys.refresh_memory();
    Ok((sys.total_memory(), sys.used_memory()))
}

#[tauri::command]
async fn get_cpu_info(state: State<'_, AppSystem>) -> Result<(usize, f32, Vec<f32>), String> {
    let mut sys = state.0.lock().map_err(|e| e.to_string())?;
    sys.refresh_cpu_usage();

    let core_count = sys.cpus().len();
    let global_usage = sys.global_cpu_usage();
    let each_core_usage = sys.cpus().iter().map(|cpu| cpu.usage()).collect();

    Ok((core_count, global_usage, each_core_usage))
}

#[tauri::command]
async fn get_disk_info() -> Result<(u64, u64, f32, Vec<DiskInfo>), String> {
    tauri::async_runtime::spawn_blocking(|| {
        let disks = Disks::new_with_refreshed_list().map_err(|e| e.to_string())?;
        let mut total_sum: u64 = 0;
        let mut used_sum: u64 = 0;
        let mut disk_list = Vec::new();

        for disk in disks.iter() {
            let total = disk.total_space();
            let available = disk.available_space();
            let used = total.saturating_sub(available);

            total_sum += total;
            used_sum += used;

            let percent = if total > 0 {
                (used as f32 / total as f32) * 100.0
            } else {
                0.0
            };

            disk_list.push(DiskInfo {
                name: disk.mount_point().to_string_lossy().to_string(),
                used,
                total,
                percent,
            });
        }

        let percent = if total_sum > 0 {
            (used_sum as f32 / total_sum as f32) * 100.0
        } else {
            0.0
        };

        Ok::<_, String>((used_sum, total_sum, percent, disk_list))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut sys = sysinfo::System::new_all().expect("failed to initialize sysinfo");
    sys.refresh_cpu_usage();
    thread::sleep(Duration::from_millis(200)); // CPU cần 2 lần đo cách nhau mới có số đúng
    sys.refresh_cpu_usage();
    sys.refresh_memory();
    
    tauri::Builder::default()
        .manage(AppSystem(Mutex::new(sys)))
        .setup(|app| {
            let win = app.get_webview_window("main").unwrap();

            if let Some(monitor) = win.current_monitor()? {
                let scale = monitor.scale_factor();

                win.set_size(LogicalSize::new(1500.0/scale, 1000.0/scale))?; // Để khi hiển thị thì logical size nhân với scale là về physical size bằng logical size thiết kế
                win.set_zoom(1.0/scale)?; // Để khi hiển thị thì logical size nhân với scale là về 1
            }
            // Lắng nghe sự kiện thay đổi scale_factor khi ng dùng thay đổi scale_factor khi đang mở app
            let w = win.clone();
            win.on_window_event(move |event| {
                if let tauri::WindowEvent::ScaleFactorChanged { scale_factor, .. } = event {
                    let _ = w.set_zoom(1.0 / scale_factor);
                }
            });
            win.show()?;
            Ok(())            
        })
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![get_memory_info, get_cpu_info, get_disk_info])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
