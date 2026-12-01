import { Outlet, useNavigate } from "react-router";
import { getCurrentWindow} from "@tauri-apps/api/window";
import { LogicalSize} from '@tauri-apps/api/dpi';
import { invoke } from '@tauri-apps/api/core';
import { useState, useRef, useEffect } from "react";
import Logo from "../components/ui/Logo.jsx";

function MainWindow () {
    const [is_window_maximized, set_is_window_maximized] = useState(false);

	const close_window = async () => {
		await getCurrentWindow().destroy();
	};

	const set_minsize_window = async () => {
        const appWindow = getCurrentWindow();
        const scale = await appWindow.scaleFactor();
		if (await appWindow.isMaximized()) {
			await appWindow.unmaximize();
		}

		await appWindow.setSize(new LogicalSize(1500/scale, 1000/scale));
		await appWindow.center();
		set_is_window_maximized(false);
	};
	const maximize_window = async () => {
    	await getCurrentWindow().maximize();
		set_is_window_maximized(true);
  	};
	const minimize_window = async () => {
    	await getCurrentWindow().minimize();
  	};

    const navigate = useNavigate();
    const [is_selected_section, set_selected_section] = useState("dashboard");

    const [global_usage, set_global_usage] = useState(0);

    const [total_memory, set_total_memory] = useState(0);
    const [used_memory, set_used_memory] = useState(0);

    const [total_disk, set_total_disk] = useState(0);
    const [used_disk, set_used_disk] = useState(0);

    const load_memory_info = async () => {
        const memory_info = await invoke("get_memory_info");
        const [total, used] = memory_info;
        set_total_memory(total);
        set_used_memory(used);
    };

    const load_cpu_info = async () => {
        const cpu_info = await invoke("get_cpu_info");
        const [core_count, global_usage, cores] = cpu_info;
        set_global_usage(global_usage);
    };

    const load_disk_info = async () => {
        const disk_info = await invoke("get_disk_info");
        const [used, total, percent, disk_list] = disk_info;

        set_used_disk(used);
        set_total_disk(total);
    };

    const loadSystemInfo = async () => {
        await load_memory_info();
        await load_cpu_info();
        await load_disk_info();
    };
    useEffect(() => {
        loadSystemInfo();
        const interval = setInterval(loadSystemInfo, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div 
            className="window"
            style={{
                display: "flex",
                flexDirection: "column",
                minHeight: "100vh",
                width: "100%",
                boxSizing: "border-box",                
            }}
        >
            <div 
                className="window_header" 
                data-tauri-drag-region
                style={{
                    backgroundColor: "#ffffff",
                    height: "60px",
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: "30px",
                    paddingLeft: "20px",
                    zIndex: 100,
                    boxSizing: "border-box",
                    borderBottom: "1px solid #E0E0E0",                    
                }}
            >
                <Logo data-tauri-drag-region></Logo>

                <div 
                    className="window_control_buttons"
                    style={{
                        marginLeft: "auto",
                        marginRight: "10px"
                    }}
                >
                    <button className="minimize_button" onClick={minimize_window}>
                        <svg fill="#000000" height="20px" width="20px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 50 50" enable-background="new 0 0 50 50" xml:space="preserve" stroke="#000000" stroke-width="1"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M40,23.99H10c-0.552,0-1,0.447-1,1s0.448,1,1,1h30c0.552,0,1-0.447,1-1S40.552,23.99,40,23.99z"></path> </g></svg>
                    </button>
                    {
                        is_window_maximized ? 
                            (
                                <button className="set_minsize_button" onClick={set_minsize_window}>
                                    <svg fill="#000000" height="20px" width="20px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 50 50" enable-background="new 0 0 50 50" xml:space="preserve" stroke="#000000" stroke-width="1"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M15.243,19.194c0.553,0,1-0.447,1-1s-0.447-1-1-1h-3.77c-0.553,0-1,0.447-1,1v21.951c0,0.553,0.447,1,1,1h21.951 c0.553,0,1-0.447,1-1v-3.765c0-0.553-0.447-1-1-1s-1,0.447-1,1v2.765H12.474V19.194H15.243z"></path> <path d="M41.474,9.146H19.522c-0.553,0-1,0.447-1,1v21.951c0,0.553,0.447,1,1,1h21.951c0.553,0,1-0.447,1-1V10.146 C42.474,9.593,42.026,9.146,41.474,9.146z M40.474,31.097H20.522V11.146h19.951V31.097z"></path> </g></svg>
                                </button>
                            ) : (
                                <button className="maximize_button" onClick={maximize_window}>
                                    <svg height="20px" width="20px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 50 50" enable-background="new 0 0 50 50" xml:space="preserve" fill="#000000" stroke="#000000" stroke-width="1"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill="#000000" d="M9.27,41.224h30c0.553,0,1-0.447,1-1v-30c0-0.552-0.447-1-1-1h-30c-0.553,0-1,0.448-1,1v30 C8.27,40.776,8.717,41.224,9.27,41.224z M10.27,11.224h28v28h-28V11.224z"></path> </g></svg>
                                </button>
                            )
                    }
                    <button className="close_button" onClick={close_window}>
                        <svg height="20px" width="20px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 50 50" enable-background="new 0 0 50 50" xml:space="preserve" fill="#000000" stroke="#000000" stroke-width="1"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill="#231F20" d="M9.016,40.837c0.195,0.195,0.451,0.292,0.707,0.292c0.256,0,0.512-0.098,0.708-0.293l14.292-14.309 l14.292,14.309c0.195,0.196,0.451,0.293,0.708,0.293c0.256,0,0.512-0.098,0.707-0.292c0.391-0.39,0.391-1.023,0.001-1.414 L26.153,25.129L40.43,10.836c0.39-0.391,0.39-1.024-0.001-1.414c-0.392-0.391-1.024-0.391-1.414,0.001L24.722,23.732L10.43,9.423 c-0.391-0.391-1.024-0.391-1.414-0.001c-0.391,0.39-0.391,1.023-0.001,1.414l14.276,14.293L9.015,39.423 C8.625,39.813,8.625,40.447,9.016,40.837z"></path> </g></svg>
                    </button>
                </div>
            </div>
            
            <div 
                className="window_body"
                style={{
                    height: "calc(100vh - 60px - 40px)",
                    display: "flex",
                    flexDirection: "row",
                    width: "100%",                     
                }}
            >
                <div className="sidebar">
                    <button className={`dashboard_button ${is_selected_section === "dashboard" ? "selected" : ""}`} 
                        onClick={() => {
                            set_selected_section("dashboard");
                            navigate("/dashboard");
                        }}>
                        <svg width="35" height="35" viewBox="0 0 20 20" fill={is_selected_section === "dashboard" ? "#FF7F50" : 'none'} xmlns="http://www.w3.org/2000/svg">
                            <path d="M7 0H2C0.89543 0 0 0.89543 0 2V9C0 10.1046 0.89543 11 2 11H7C8.10457 11 9 10.1046 9 9V2C9 0.89543 8.10457 0 7 0Z" fill="white"/>
                            <mask id="stroke0_2051_9" fill="white">
                            <path d="M7 0H2C0.89543 0 0 0.89543 0 2V9C0 10.1046 0.89543 11 2 11H7C8.10457 11 9 10.1046 9 9V2C9 0.89543 8.10457 0 7 0Z"/>
                            </mask>
                            <path d="M2 0H7C8.10457 0 9 0.89543 9 2V9C9 10.1046 8.10457 11 7 11H2C0.89543 11 0 10.1046 0 9V2C0 0.89543 0.89543 0 2 0Z" stroke-width="2.5" stroke="#FF7F50" mask="url(#stroke0_2051_9)"/>
                            <path d="M18 0H13C11.8954 0 11 0.89543 11 2V5C11 6.10457 11.8954 7 13 7H18C19.1046 7 20 6.10457 20 5V2C20 0.89543 19.1046 0 18 0Z" fill="white"/>
                            <mask id="stroke1_2051_9" fill="white">
                            <path d="M18 0H13C11.8954 0 11 0.89543 11 2V5C11 6.10457 11.8954 7 13 7H18C19.1046 7 20 6.10457 20 5V2C20 0.89543 19.1046 0 18 0Z"/>
                            </mask>
                            <path d="M13 0H18C19.1046 0 20 0.89543 20 2V5C20 6.10457 19.1046 7 18 7H13C11.8954 7 11 6.10457 11 5V2C11 0.89543 11.8954 0 13 0Z" stroke-width="2.5" stroke="#FF7F50" mask="url(#stroke1_2051_9)"/>
                            <path d="M7 13H2C0.89543 13 0 13.8954 0 15V18C0 19.1046 0.89543 20 2 20H7C8.10457 20 9 19.1046 9 18V15C9 13.8954 8.10457 13 7 13Z" fill="white"/>
                            <mask id="stroke2_2051_9" fill="white">
                            <path d="M7 13H2C0.89543 13 0 13.8954 0 15V18C0 19.1046 0.89543 20 2 20H7C8.10457 20 9 19.1046 9 18V15C9 13.8954 8.10457 13 7 13Z"/>
                            </mask>
                            <path d="M2 13H7C8.10457 13 9 13.8954 9 15V18C9 19.1046 8.10457 20 7 20H2C0.89543 20 0 19.1046 0 18V15C0 13.8954 0.89543 13 2 13Z" stroke-width="2.5" stroke="#FF7F50" mask="url(#stroke2_2051_9)"/>
                            <path d="M18 9H13C11.8954 9 11 9.89543 11 11V18C11 19.1046 11.8954 20 13 20H18C19.1046 20 20 19.1046 20 18V11C20 9.89543 19.1046 9 18 9Z" fill="white"/>
                            <mask id="stroke3_2051_9" fill="white">
                            <path d="M18 9H13C11.8954 9 11 9.89543 11 11V18C11 19.1046 11.8954 20 13 20H18C19.1046 20 20 19.1046 20 18V11C20 9.89543 19.1046 9 18 9Z"/>
                            </mask>
                            <path d="M13 9H18C19.1046 9 20 9.89543 20 11V18C20 19.1046 19.1046 20 18 20H13C11.8954 20 11 19.1046 11 18V11C11 9.89543 11.8954 9 13 9Z" stroke-width="2.5" stroke="#FF7F50" mask="url(#stroke3_2051_9)"/>
                        </svg>
                    </button>
                    <button className={`launch_button ${is_selected_section === "launch" ? "selected" : ""}`} 
                        onClick={() => {
                            set_selected_section("launch");
                            navigate("/launch");
                        }}>
                        <svg width="46" height="40" viewBox="-1 -1 13 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M0 0.5L0 13.37C0 13.77 0.44 14.01 0.77 13.79L10.61 7.36C10.91 7.16 10.91 6.72 10.61 6.52L0.77 0.08C0.44 -0.14 0 0.1 0 0.5Z"
                            fill={is_selected_section === "launch" ? "#FF7F50" : "none"}
                            stroke="#FF7F50"
                            strokeWidth="1"
                            strokeLinejoin="round"
                        />
                        </svg>
                    </button>
                    {/* <button className={`remote_explorer_button ${is_selected_section === "remote_explorer" ? "selected" : ""}`} 
                        onClick={() => {
                            set_selected_section("remote_explorer");
                            navigate("/remote-explorer");
                        }}>
                        <RemoteIcon size={35} color="#FF7F50"></RemoteIcon>
                    </button> */}
                </div>

                <div className="content">
                    <Outlet />
                </div>
            </div>

            <div
                className="window_footer"
                style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    padding: '0px 20px',
                    width: '100%',
                    height: "40px",
                    backgroundColor: "#ffffff",
                    borderTop: "1px solid #e6e6e6",
                    boxSizing: 'border-box'
                }}
            >
                <div
                    className="general_system_info"
                    style={{
                        display: "flex",
                        flexDirection: "row",
                        gap: "50px",
                        alignItems: "center",
                        fontSize: '14px',
                        fontFamily: "inherit",
                        color: "#555",
                        fontWeight: '500',
                        marginLeft: "auto",
                        boxSizing: 'border-box'
                    }}
                >
                    <span>
                        <span style={{fontWeight: 600}}>CPU</span> {"\u00A0".repeat(1)} {global_usage.toFixed(2)}%
                    </span>
                    <span>
                        <span style={{fontWeight: 600}}>RAM</span> {"\u00A0".repeat(1)} {(used_memory / 1024 / 1024 / 1024).toFixed(2)} GB used of {(total_memory / 1024 / 1024 / 1024).toFixed(2)} GB
                    </span>      
                    <span>
                        <span style={{fontWeight: 600}}>Disk</span> {"\u00A0".repeat(1)} {(used_disk / 1024 / 1024 / 1024).toFixed(2)} GB used (total {(total_disk / 1024 / 1024 / 1024).toFixed(2)} GB) 
                    </span>              
                </div>
            </div>
        </div>
    )
}
export default MainWindow;



