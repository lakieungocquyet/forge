import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from 'react-router';
import { getCurrentWindow} from "@tauri-apps/api/window";
import { invoke } from '@tauri-apps/api/core';
import { useCpuHistory } from "../../../hooks/useCpuHistory";
import { useMemoryHistory } from "../../../hooks/useMemoryHistory";
import { Sparkline } from "../../../components/ui/Sparkline";
import Divider from "../../../components/ui/Divider";

function Dashboard() {
    const [core_count, set_core_count] = useState(0);
    const [global_usage, set_global_usage] = useState(0);
    const [cores, set_cores] = useState([]);

    const [total_memory, set_total_memory] = useState(0);
    const [used_memory, set_used_memory] = useState(0);

    const [total_disk, set_total_disk] = useState(0);
    const [used_disk, set_used_disk] = useState(0);
    const [disk_percent, set_disk_percent] = useState(0);
    const [disk_list, set_disk_list] = useState([]);


    const [show_cores, set_show_cores] = useState(false);
    const [show_disks, set_show_disks] = useState(false);

    const load_memory_info = async () => {
        const memory_info = await invoke("get_memory_info");
        const [total, used] = memory_info;
        set_total_memory(total);
        set_used_memory(used);
    };

    const load_cpu_info = async () => {
        const cpu_info = await invoke("get_cpu_info");
        const [core_count, global_usage, cores] = cpu_info;
        set_core_count(core_count);
        set_global_usage(global_usage);
        set_cores(cores);
    };

    const load_disk_info = async () => {
        const disk_info = await invoke("get_disk_info");
        const [used, total, percent, disk_list] = disk_info;

        set_used_disk(used);
        set_total_disk(total);
        set_disk_percent(percent);
        set_disk_list(disk_list);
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

    const memory_usage_percentage = total_memory
        ? ((used_memory / total_memory) * 100).toFixed(2)
        : 0;

    const [scale, set_scale] = useState(1);

    useEffect(() => {
        async function getScale() {
            const appWindow = getCurrentWindow();
            const value = await appWindow.scaleFactor();

            set_scale(value);
            console.log(`Scale factor: ${value}`);
        }

        getScale();
    }, []);

    const cpuHistory = useCpuHistory(100, 1000);
    const memoryHistory = useMemoryHistory(100, 1000);

    const divRef = useRef(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useEffect(() => {
        const element = divRef.current;
        if (!element) return;

        const observer = new ResizeObserver((entries) => {
            for (let entry of entries) {
                setSize({
                    width: entry.contentRect.width,
                    height: entry.contentRect.height,
                });
            }
        });

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return (
        <div 
            className="dashboard"
            style={{
                backgroundColor: "#F9F8F6",
                height: "100%",
                width: "100%",
                display: "flex",
                flexDirection: "column",
                padding: "30px 30px",
                gap: "30px",
                boxSizing: "border-box",                
            }}
        >
            <span 
                className="dashboard_label"
                style={{
                    fontSize: "35px",
                    fontWeight: 500,
                    color: "#000",                    
                }}
            > 
                Dashboard 
            </span>
            <div 
                className="system_information"
                style={{
                    backgroundColor: "#fff",
                    width: "100%",
                    display: "flex",
                    flexDirection: "row",
                    gap: "20px",
                    alignItems: "center",
                    border: "1px solid #e6e6e6",
                    boxShadow: "0px 0px 10px 5px rgba(0, 0, 0, 0.03)",
                    boxSizing: "border-box",
                    padding: "20px 20px",
                    borderRadius: "10px",                    
                }}
            > 
                <span 
                    className="system_information_label"
                    style={{
                        fontSize: "25px",
                        fontWeight: 600,
                        width: "fit-content",
                        borderRadius: "10px",
                        padding: "5px 10px",                      
                    }}
                > 
                    System Information 
                </span>
            </div>
            <div 
                className="system_monitoring"
                style={{
                    backgroundSolor: "transparent",
                    height: "150px",
                    boxSizing: 'border-box',
                    width: "100%",
                    display: "grid",
                    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                    gap: "20px",                   
                }}
            >
                <div 
                    className="cpu"
                    style={{
                        minWidth: "400px",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        boxSizing: 'border-box',
                        gap: "10px",      
                        position: 'relative'                  
                    }}
                >
                    <div 
                        className="general_cpu_info_container"
                        style={{
                            borderRadius: "10px",
                            display: "flex",
                            flexDirection: "column",
                            backgroundColor: "#fff",
                            width: "100%",
                            height: "100%",
                            padding: "20px 20px",
                            border: "1px solid #EDE8E1",
                            boxShadow: "0 1px 2px rgba(60,40,20,0.06), 0 20px 44px -14px rgba(120,70,20,0.28)",
                            boxSizing: "border-box",                            
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "row", 
                                width: "100%",
                                alignItems: "center",
                                gap: "15px"                                   
                            }}
                        >
                            <span
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: "10px",
                                    background: `linear-gradient(145deg, #FF9A4D, #FE630E)`,
                                    padding: "8px 8px",
                                    boxShadow: "0 8px 16px -6px rgba(242,106,27,0.55)",
                                    boxSizing: "border-box",     
                                }}
                            >
                                <svg width="35" height="35" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M5.18109 5.1811C5.2342 5.128 5.32905 5.0623 5.63166 5.0216C5.95434 4.97823 6.3923 4.97675 7.0698 4.97675H8.93019C9.60769 4.97675 10.0457 4.97823 10.3683 5.0216C10.671 5.0623 10.7658 5.128 10.8189 5.1811C10.872 5.2342 10.9377 5.32899 10.9784 5.63169C11.0218 5.95429 11.0233 6.3923 11.0233 7.0698V8.93019C11.0233 9.60769 11.0218 10.0457 10.9784 10.3683C10.9377 10.671 10.872 10.7658 10.8189 10.8189C10.7658 10.872 10.671 10.9377 10.3683 10.9784C10.0457 11.0218 9.60769 11.0233 8.93019 11.0233H7.0698C6.3923 11.0233 5.95434 11.0218 5.63166 10.9784C5.32905 10.9377 5.2342 10.872 5.18109 10.8189C5.12798 10.7658 5.0623 10.671 5.02161 10.3683C4.97823 10.0457 4.97675 9.60769 4.97675 8.93019V7.0698C4.97675 6.3923 4.97823 5.95429 5.02161 5.63169C5.0623 5.32899 5.12798 5.2342 5.18109 5.1811Z" fill="#fff"/>
                                <path d="M8 0C8.3853 0 8.6977 0.314686 8.6977 0.699996V1.48884C9.2084 1.48991 9.6717 1.49342 10.0932 1.50495L10.093 1.48837V0.699996C10.093 0.314686 10.4054 0 10.7907 0C11.176 0 11.4884 0.314686 11.4884 0.699996V1.48837C11.4884 1.52487 11.4856 1.56072 11.4802 1.5957C12.4162 1.71067 13.0648 1.94879 13.558 2.44198C14.0512 2.93517 14.2893 3.58381 14.4043 4.51984C14.4393 4.51443 14.4751 4.51163 14.5116 4.51163H15.3C15.6853 4.51163 16 4.82399 16 5.2093C16 5.5946 15.6853 5.907 15.3 5.907H14.5116L14.495 5.9068C14.5066 6.3283 14.5106 6.7916 14.5116 7.3023H15.3C15.6853 7.3023 16 7.6147 16 8C16 8.3853 15.6853 8.6977 15.3 8.6977H14.5112C14.5101 9.2084 14.5066 9.6717 14.495 10.0932L14.5116 10.093H15.3C15.6853 10.093 16 10.4054 16 10.7907C16 11.176 15.6853 11.4884 15.3 11.4884H14.5116C14.4751 11.4884 14.4393 11.4856 14.4043 11.4802C14.2893 12.4162 14.0512 13.0648 13.558 13.558C13.0648 14.0512 12.4162 14.2893 11.4802 14.4043C11.4856 14.4393 11.4884 14.4751 11.4884 14.5116V15.3C11.4884 15.6853 11.176 16 10.7907 16C10.4054 16 10.093 15.6853 10.093 15.3V14.5116L10.0932 14.495C9.6717 14.5066 9.2084 14.5106 8.6977 14.5116V15.3C8.6977 15.6853 8.3853 16 8 16C7.6147 16 7.3023 15.6853 7.3023 15.3V14.5112C6.7916 14.5101 6.3283 14.5066 5.90678 14.495L5.90698 14.5116V15.3C5.90698 15.6853 5.59462 16 5.2093 16C4.82399 16 4.51163 15.6853 4.51163 15.3V14.5116C4.51163 14.4751 4.51443 14.4393 4.51984 14.4043C3.58381 14.2893 2.93517 14.0512 2.44198 13.558C1.94879 13.0648 1.71067 12.4162 1.5957 11.4802C1.56071 11.4856 1.52487 11.4884 1.48837 11.4884H0.7C0.31469 11.4884 0 11.176 0 10.7907C0 10.4054 0.31469 10.093 0.7 10.093H1.48837L1.50495 10.0932C1.49342 9.6717 1.48944 9.2084 1.48837 8.6977H0.7C0.31469 8.6977 0 8.3853 0 8C0 7.6147 0.31469 7.3023 0.7 7.3023H1.48884C1.48991 6.7916 1.49342 6.3283 1.50495 5.9068L1.48837 5.907H0.7C0.31469 5.907 0 5.5946 0 5.2093C0 4.82399 0.31469 4.51163 0.7 4.51163H1.48837C1.52487 4.51163 1.56071 4.51443 1.5957 4.51984C1.71067 3.58381 1.94879 2.93517 2.44198 2.44198C2.93517 1.94879 3.58381 1.71067 4.51984 1.5957C4.51443 1.56072 4.51163 1.52487 4.51163 1.48837V0.699996C4.51163 0.314686 4.82399 0 5.2093 0C5.59462 0 5.90698 0.314686 5.90698 0.699996V1.48837L5.90678 1.50495C6.3283 1.49342 6.7916 1.48944 7.3023 1.48837V0.699996C7.3023 0.314686 7.6147 0 8 0ZM7.0238 3.5814C6.4054 3.58136 5.87247 3.58133 5.44573 3.63871C4.98839 3.70019 4.55001 3.83885 4.19443 4.19443C3.83885 4.55001 3.70019 4.98839 3.63871 5.4457C3.58133 5.8725 3.58136 6.4054 3.5814 7.0238V8.9762C3.58136 9.5946 3.58133 10.1275 3.63871 10.5543C3.70019 11.0116 3.83885 11.45 4.19443 11.8056C4.55001 12.1612 4.98839 12.2998 5.44573 12.3613C5.87247 12.4187 6.4054 12.4186 7.0238 12.4186H8.9762C9.5946 12.4186 10.1275 12.4187 10.5543 12.3613C11.0116 12.2998 11.45 12.1612 11.8056 11.8056C12.1612 11.45 12.2998 11.0116 12.3613 10.5543C12.4187 10.1275 12.4186 9.5946 12.4186 8.9762V7.0238C12.4186 6.4054 12.4187 5.8725 12.3613 5.4457C12.2998 4.98839 12.1612 4.55001 11.8056 4.19443C11.45 3.83885 11.0116 3.70019 10.5543 3.63871C10.1275 3.58133 9.5947 3.58136 8.9762 3.5814H7.0238Z" fill-rule="evenodd" clip-rule="evenodd" fill="#FFF"/>
                                </svg>                      
                            </span>
                            <span 
                                className="cpu_label"
                                style={{
                                    fontSize: "25px",
                                    fontWeight: 600,
                                    width: "fit-content",
                                    boxSizing: "border-box",  
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "start", gap: 5                               
                                }}
                            > 
                                System CPU 
                                <div 
                                    className="cpu_usage_info_label"
                                    style={{
                                        fontSize: "13px",
                                        fontWeight: 400,                                            
                                    }}
                                > 
                                    Global usage: 
                                </div>                                
                            </span>
                            <button 
                                className="explore_details_cpu_info_button" 
                                onClick={() => set_show_cores(!show_cores)}
                                style={{
                                    height: "30px",
                                    width: "40px",
                                    border: "none",
                                    borderRadius: "5px",
                                    border: "1px solid #F6F0E8",
                                    backgroundColor: "#F6F0E8",
                                    cursor: "pointer",
                                    marginLeft: "auto",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",                                    
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor="#fff"
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor="#F6F0E8"
                                }}                                
                            >
                                {show_cores ? 
                                    (<svg width="15px" height="15px" fill="#000000" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" enable-background="new 0 0 24 24"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M16.9,13.4l-4.2-4.2l0,0c-0.4-0.4-1-0.4-1.4,0l-4.2,4.2c-0.4,0.4-0.4,1,0,1.4s1,0.4,1.4,0l3.5-3.5l3.5,3.5c0.2,0.2,0.4,0.3,0.7,0.3l0,0c0.3,0,0.5-0.1,0.7-0.3C17.3,14.4,17.3,13.8,16.9,13.4z"></path></g></svg>) : 
                                    (<svg width="15px" height="15px" fill="#000000" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" enable-background="new 0 0 24 24"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M20,11H4c-0.6,0-1,0.4-1,1s0.4,1,1,1h16c0.6,0,1-0.4,1-1S20.6,11,20,11z M4,8h16c0.6,0,1-0.4,1-1s-0.4-1-1-1H4C3.4,6,3,6.4,3,7S3.4,8,4,8z M20,16H4c-0.6,0-1,0.4-1,1s0.4,1,1,1h16c0.6,0,1-0.4,1-1S20.6,16,20,16z"></path></g></svg>)
                                }
                            </button>                            
                        </div>                        
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "row",
                                alignItems: "end",
                                boxSizing: "border-box",    
                                width: "100%",
                                height: "100px"
                            }}
                            ref={divRef}
                        >
                            <div 
                                className="general_cpu_info"
                                style={{
                                    boxSizing: "border-box", 
                                    display: "flex",
                                    flexDirection: "column",     
                                    alignItems: "start",
                                    width: "190px",                           
                                }}
                            >
                                <div 
                                    className="cpu_usage_info_value" 
                                    style={{
                                        width: "100%",
                                        fontSize: "45px",
                                        fontWeight: 600,
                                        textAlign: "right", 
                                        lineHeight: 1.2                                            
                                    }}
                                > 
                                    {global_usage.toFixed(2)} <span style={{fontSize: "30px", fontWeight: "500", color: "#555"}}>%</span> 
                                </div>
                                <div 
                                    className="cpu_total_cores_info"
                                    style={{
                                        width: "100%",
                                        fontSize: "15px",
                                        fontWeight: 400,
                                        color: "#555", textAlign: "left",                                      
                                    }}
                                > 
                                    used of {core_count} cores 
                                </div>
                            </div>                            
                            <Sparkline width={(size.width - 200)} height={(size.height)} style={{marginLeft: "auto"}} data={cpuHistory} />
                        </div>
                        {(() => {
                            let color = "#4caf50";
                            if (global_usage > 80) color = "#ff3b30";
                            else if (global_usage > 60) color = "#ff9500";
                            else if (global_usage > 30) color = "#ffd60a";
                            return(
                                <div
                                    style={{
                                        marginTop: "20px",
                                        display: "flex", flexDirection: 'column', gap: "10px"
                                    }}
                                >
                                    <div
                                        style={{
                                            width: "100%",
                                            height: "12px",
                                            backgroundColor: "#F3ECE3",
                                            borderRadius: "10px",   
                                            overflow: "hidden",                          
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: `${global_usage}%`, background: color, 
                                                height: "100%",
                                                borderRadius: "10px",
                                                transition: "width 0.35s ease", 
                                            }}                        
                                        ></div>
                                    </div> 
                                    <div
                                        style={{
                                            width: "100%",   
                                            overflow: "hidden",   
                                            display: "flex",
                                            flexDirection: "row",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            fontSize: "13px",
                                            color: "#6B6058",   
                                            fontWeight: "500"             
                                        }}
                                    >
                                        <span>0%</span>
                                        <span>50%</span>
                                        <span>100%</span>
                                    </div>                                                               
                                </div>
                            ) 
                        })()}                        
                    </div>
                    {show_cores && (
                        <div 
                            className="details_cpu_info_container"
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "start",
                                gap: "15px",
                                position: "absolute",
                                top: "275px",
                                width: "100%",
                                borderRadius: "10px",
                                border: "1px solid #EDE8E1",
                                boxShadow: "0 1px 2px rgba(60,40,20,0.06), 0 20px 44px -14px rgba(120,70,20,0.28)",                                
                                backgroundColor: "#fff",
                                padding: "20px 20px",
                                boxSizing: "border-box"                                                         
                            }}
                        >                       
                            <span
                                style={{
                                    display: "flex",
                                    flexDirection: 'row',
                                    alignItems: "center",
                                    gap: "10px",     
                                    width: "100%"                            
                                }}
                            >
                                <span
                                    style={{
                                        borderRadius: "10px",
                                        background: `linear-gradient(145deg, #FF9A4D, #FE630E)`,
                                        padding: "5px 10px",
                                        boxShadow: "0 8px 16px -6px rgba(242,106,27,0.55)",                                           
                                    }}
                                >
                                    <svg width="20" height="20" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M8 1C8 0.447715 8.44772 0 9 0H12C12.5523 0 13 0.447715 13 1V20H8V1Z" fill="#ffffff"/>
                                    <path d="M15 6C15 5.44772 15.4477 5 16 5H19C19.5523 5 20 5.44772 20 6V20H15V6Z" fill="#ffffff"/>
                                    <path d="M1 11C1 10.4477 1.44772 10 2 10H5C5.55228 10 6 10.4477 6 11V20H1V11Z" fill="#ffffff"/>
                                    <path d="M0 20H21V21H0V20Z" fill="#ffffff"/>
                                    </svg>
                                </span>
                                <span
                                    style={{
                                        fontSize: "15px",
                                        fontWeight: "500", 
                                        boxSizing: "border-box",  
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "start", gap: 2                                                                             
                                    }}                            
                                >
                                    CPU details
                                    <div 
                                        style={{
                                            fontSize: "12px",
                                            fontWeight: 400,                                            
                                        }}
                                    > 
                                        Usage per core
                                    </div>                                    
                                </span>
                                <span
                                    style={{
                                        fontSize: "13px",
                                        fontWeight: 500,
                                        padding: "5px 15px",
                                        borderRadius: "999px",
                                        background: "#F6F0E8",
                                        color: "#3A322B",  
                                        marginLeft: "auto"                                    
                                    }}                                
                                >
                                    {core_count} {" "} cores
                                </span>                                
                            </span>
                            <Divider color="#F0EAE2"/>
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "start",     
                                    gap: "5px",                            
                                    width: "100%",
                                    boxSizing: "border-box",
                                    height: "300px",
                                    overflowY: "auto",   
                                    paddingRight: "15px"                                 
                                }}
                            >
                                {cores.map((usage, index) => {
                                    let color = "#4caf50";
                                    if (usage > 80) color = "#ff3b30";
                                    else if (usage > 60) color = "#ff9500";
                                    else if (usage > 30) color = "#ffd60a";
                                return (
                                    <div 
                                        key={index} 
                                        className="core"
                                        style={{
                                            display: "grid",
                                            gridTemplateColumns: "110px 1fr",
                                            gridTemplateAreas: "'left right'",
                                            alignItems: "center",
                                            width: "100%"                                
                                        }}
                                    >
                                        <div 
                                            className="core_header"
                                            style={{
                                                gridArea: "left",
                                                display: "flex",
                                                fontSize: "13px",
                                                fontFamily: "inherit",
                                                gap: "5px",
                                                alignItems: "center",  
                                            }}                                            
                                        >
                                            <span 
                                                className="core_label"
                                                style={{
                                                    width: "50px",
                                                    color: "#555",
                                                    fontWeight: "500",                                                    
                                                }}
                                            >
                                                CPU {index + 1}
                                            </span>
                                            <span 
                                                className="core_value" 
                                                style={{ 
                                                    color: color,
                                                    width: "30px",
                                                    fontWeight: 500,
                                                    textAlign: "right",                                                     
                                                }}
                                            >
                                                {usage.toFixed(0)}%
                                            </span>
                                        </div>
                                        <div 
                                            className="core_bar"
                                            style={{
                                                gridArea: "right",
                                                width: "100%",
                                                height: "10px",
                                                backgroundColor: "#eeeeee",
                                                borderRadius: "10px",   
                                                overflow: "hidden",                                                
                                            }}
                                        >
                                            <div 
                                                className="core_bar_fill" 
                                                style={{ 
                                                    width: `${usage}%`, 
                                                    background: color, 
                                                    borderRadius: "10px", 
                                                    height: "100%",
                                                    borderRadius: "10px",
                                                    transition: "width 0.35s ease",
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                )})}
                            </div>
                        </div>
                    )}                    
                </div>
                <div 
                    className="memory"
                    style={{
                        minWidth: "400px",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        boxSizing: 'border-box',
                        gap: "10px",                                        
                    }}                    
                >
                    <div 
                        className="general_cpu_info_container"
                        style={{
                            borderRadius: "10px",
                            display: "flex",
                            flexDirection: "column",
                            backgroundColor: "#fff",
                            width: "100%",
                            height: "100%",
                            padding: "20px 20px",
                            border: "1px solid #EDE8E1",
                            boxShadow: "0 1px 2px rgba(60,40,20,0.06), 0 20px 44px -14px rgba(120,70,20,0.28)",
                            boxSizing: "border-box",                            
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "row", 
                                width: "100%",
                                alignItems: "center",
                                gap: "15px"     
                            }}
                        >
                            <span
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: "10px",
                                    background: `linear-gradient(145deg, #FF9A4D, #FE630E)`,
                                    padding: "8px 8px",
                                    boxShadow: "0 8px 16px -6px rgba(242,106,27,0.55)",
                                    boxSizing: "border-box",     
                                }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" height="35px" width="35px" fill="#ffffff"><path d="M10.28,24.72h2.78V15.28H10.28v9.44Zm8.33,0h2.78V15.28H18.61v9.44Zm8.33,0h2.78V15.28H26.94v9.44ZM6.11,28.89H33.89V11.11H6.11V28.89Zm0,0V11.11V28.89ZM8.61,35V31.67H6.11q-1.12,0-1.95-0.83T3.33,28.89V11.11q0-1.12 0.83-1.95T6.11,8.33h2.5V5h2.78V8.33h7.22V5h2.78V8.33h7.22V5h2.78V8.33h2.5q1.12,0 1.95,0.83t0.83,1.95V28.89q0,1.12-0.83,1.95t-1.95,0.83h-2.5V35H28.61V31.67H21.39V35H18.61V31.67H11.39V35H8.61Z"/></svg>
                            </span>  
                            <span 
                                className="memory_label"
                                style={{
                                    fontSize: "25px",
                                    fontWeight: 600,
                                    width: "fit-content",
                                    boxSizing: "border-box",  
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "start", gap: 5                               
                                }}
                            > 
                                System Memory 
                                <div 
                                    className="memory_usage_info_label"
                                    style={{
                                        fontSize: "13px",
                                        fontWeight: 400,                                            
                                    }}                                    
                                > 
                                    Global usage: 
                                </div>
                            </span>                                              
                        </div>   
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "row",
                                alignItems: "end",
                                boxSizing: "border-box",    
                                width: "100%",
                                height: "100px"
                            }}
                            ref={divRef}
                        >
                            <div 
                                className="memory_usage_info"
                                style={{
                                    boxSizing: "border-box", 
                                    display: "flex",
                                    flexDirection: "column",     
                                    alignItems: "start",
                                    width: "190px",                                 
                                }}
                            >
                                <div 
                                    className="memory_usage_info_value"
                                    style={{
                                        width: "100%",
                                        fontSize: "45px",
                                        fontWeight: 600,
                                        textAlign: "right", 
                                        lineHeight: 1.2                                            
                                    }}                                    
                                > 
                                    {memory_usage_percentage} <span style={{fontSize: "30px", fontWeight: "500", color: "#555"}}>%</span> 
                                </div>
                                <div 
                                    className="memory_total_ram_info"
                                    style={{
                                        width: "100%",
                                        fontSize: "15px",
                                        fontWeight: 400,
                                        color: "#555", textAlign: "left",                                      
                                    }}                                    
                                >
                                    {(used_memory / 1024 / 1024 / 1024).toFixed(2)} GB used of {(total_memory / 1024 / 1024 / 1024).toFixed(2)} GB
                                </div>                          
                            </div>
                            <Sparkline width={(size.width - 200)} height={(size.height)} style={{marginLeft: "auto"}} data={memoryHistory} />
                        </div>                                         
                        {(() => {
                            let color = "#4caf50";
                            if (memory_usage_percentage > 80) color = "#ff3b30";
                            else if (memory_usage_percentage > 60) color = "#ff9500";
                            else if (memory_usage_percentage > 30) color = "#ffd60a";
                            return(
                                <div
                                    style={{
                                        marginTop: "20px",
                                        display: "flex", flexDirection: 'column', gap: "10px"
                                    }}                                    
                                >
                                    <div
                                        style={{
                                            width: "100%",
                                            height: "12px",
                                            backgroundColor: "#F3ECE3",
                                            borderRadius: "10px",   
                                            overflow: "hidden", 
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: `${memory_usage_percentage}%`, background: color, 
                                                height: "100%",
                                                borderRadius: "10px",
                                                transition: "width 0.35s ease", 
                                            }}                        
                                        ></div>
                                    </div>
                                    <div
                                        style={{
                                            width: "100%",   
                                            overflow: "hidden",   
                                            display: "flex",
                                            flexDirection: "row",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            fontSize: "13px",
                                            color: "#6B6058",   
                                            fontWeight: "500"             
                                        }}
                                    >
                                        <span>0%</span>
                                        <span>50%</span>
                                        <span>100%</span>
                                    </div>                                                                  
                                </div>
                            ) 
                        })()}                    
                    </div>                    
                </div>
                <div 
                    className="disks"
                    style={{
                        minWidth: "400px",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        boxSizing: 'border-box',
                        gap: "10px",      
                        position: 'relative'                   
                    }}                    
                >
                    <div 
                        className="general_disk_info_container"
                        style={{
                            borderRadius: "10px",
                            display: "flex",
                            flexDirection: "column",
                            backgroundColor: "#fff",
                            width: "100%",
                            height: "100%",
                            padding: "20px 20px",
                            border: "1px solid #EDE8E1",
                            boxShadow: "0 1px 2px rgba(60,40,20,0.06), 0 20px 44px -14px rgba(120,70,20,0.28)",
                            boxSizing: "border-box",                            
                        }}                        
                    >
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "row", 
                                width: "100%",
                                alignItems: "center",
                                gap: "15px"         
                            }}
                        >
                            <span
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: "10px",
                                    background: `linear-gradient(145deg, #FF9A4D, #FE630E)`,
                                    padding: "8px 8px",
                                    boxShadow: "0 8px 16px -6px rgba(242,106,27,0.55)",
                                    boxSizing: "border-box",    
                                }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" height="35px" width="35px" fill="#ffffff"><path d="M5,33.33V27H35v6.33H5Zm2.78-1.61h3.11V28.61H7.78v3.11ZM5,13V6.67H35V13H5Zm2.78-1.61h3.11V8.28H7.78v3.11ZM5,23.17V16.83H35v6.33H5Zm2.78-1.61h3.11V18.44H7.78v3.11Z"/></svg>                                
                            </span>    
                            <span 
                                className="disk_label"
                                style={{
                                    fontSize: "25px",
                                    fontWeight: 600,
                                    width: "fit-content",
                                    boxSizing: "border-box",  
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "start", gap: 5                                      
                                }}
                            > 
                                System Disk
                                <div 
                                    className="disk_usage_info_label"
                                    style={{
                                        fontSize: "13px",
                                        fontWeight: 400,                                             
                                    }}
                                > 
                                    Global usage: 
                                </div>
                            </span>    
                            <button 
                                className="explore_details_disk_info_button" 
                                onClick={() => set_show_disks(!show_disks)}
                                style={{
                                    height: "30px",
                                    width: "40px",
                                    border: "none",
                                    borderRadius: "5px",
                                    border: "1px solid #F6F0E8",
                                    backgroundColor: "#F6F0E8",
                                    cursor: "pointer",
                                    marginLeft: "auto",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",                                    
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor="#fff"
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor="#F6F0E8"
                                }} 
                            >
                                {show_disks ? 
                                    (<svg width="15px" height="15px" fill="#000000" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" enable-background="new 0 0 24 24"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M16.9,13.4l-4.2-4.2l0,0c-0.4-0.4-1-0.4-1.4,0l-4.2,4.2c-0.4,0.4-0.4,1,0,1.4s1,0.4,1.4,0l3.5-3.5l3.5,3.5c0.2,0.2,0.4,0.3,0.7,0.3l0,0c0.3,0,0.5-0.1,0.7-0.3C17.3,14.4,17.3,13.8,16.9,13.4z"></path></g></svg>) : 
                                    (<svg width="15px" height="15px" fill="#000000" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" enable-background="new 0 0 24 24"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M20,11H4c-0.6,0-1,0.4-1,1s0.4,1,1,1h16c0.6,0,1-0.4,1-1S20.6,11,20,11z M4,8h16c0.6,0,1-0.4,1-1s-0.4-1-1-1H4C3.4,6,3,6.4,3,7S3.4,8,4,8z M20,16H4c-0.6,0-1,0.4-1,1s0.4,1,1,1h16c0.6,0,1-0.4,1-1S20.6,16,20,16z"></path></g></svg>)
                                }
                            </button>
                        </div>      
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "row",
                                alignItems: "end",
                                boxSizing: "border-box",    
                                width: "100%",
                                height: "100px"
                            }}
                            ref={divRef}
                        >
                            <div 
                                className="general_disk_info"
                                style={{
                                    boxSizing: "border-box", 
                                    display: "flex",
                                    flexDirection: "column",     
                                    alignItems: "start",
                                    width: "180px", 
                                }}                            
                            >                        
                                <div 
                                    className="disk_usage_info_value"
                                    style={{
                                        width: "100%",
                                        fontSize: "45px",
                                        fontWeight: 600,
                                        textAlign: "right", 
                                        lineHeight: 1.2                                            
                                    }}                                    
                                > 
                                    {disk_percent.toFixed(2)} <span style={{fontSize: "30px", fontWeight: "500", color: "#555"}}>%</span> 
                                </div>
                                <div 
                                    className="disk_total_space_info"
                                    style={{
                                        width: "100%",
                                        fontSize: "15px",
                                        fontWeight: 400,
                                        color: "#555", textAlign: "left",                                      
                                    }}                                    
                                >
                                    {(used_disk / 1024 / 1024 / 1024 / 1024).toFixed(2)} TB used of {(total_disk / 1024 / 1024 / 1024 / 1024).toFixed(2)} TB
                                </div>
                            </div>
                            <div
                                style={{
                                    width: "fit-content", 
                                    height: "50%", 
                                    marginLeft: "auto",
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "flex-end",
                                    gap: "10px",
                                    background: "#F6F0E8",
                                    borderRadius: "15px",
                                    padding: "10px 15px",                                    
                                }}
                            >
                                <span
                                    style={{
                                        fontSize: "15px",
                                        fontWeight: 500,
                                        color: "#6B6058",                                        
                                    }}
                                >
                                    Free
                                </span>
                                <span
                                    style={{
                                        fontSize: "20px",
                                        fontWeight: "800",
                                        color: "#1F1A16",
                                        letterSpacing: "-0.01em",
                                        fontVariantNumeric: "tabular-nums",                                        
                                    }}
                                >
                                    {((total_disk / 1024 / 1024 / 1024 / 1024).toFixed(2)-(used_disk / 1024 / 1024 / 1024 / 1024).toFixed(2)).toFixed(2)} TB
                                </span>
                            </div>                        
                        </div>                                        
                        {(() => {
                            let color = "#4caf50";
                            if (disk_percent > 80) color = "#ff3b30";
                            else if (disk_percent > 60) color = "#ff9500";
                            else if (disk_percent > 30) color = "#ffd60a";
                            return(
                                <div
                                    style={{
                                        marginTop: "20px",
                                        display: "flex", flexDirection: 'column', gap: "10px"
                                    }}                                
                                >
                                    <div
                                        style={{
                                            width: "100%",
                                            height: "12px",
                                            backgroundColor: "#F3ECE3",
                                            borderRadius: "10px",   
                                            overflow: "hidden",                          
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: `${disk_percent}%`, background: color, 
                                                height: "100%",
                                                borderRadius: "10px",
                                                transition: "width 0.35s ease", 
                                            }}                        
                                        ></div>
                                    </div>  
                                    <div
                                        style={{
                                            width: "100%",   
                                            overflow: "hidden",   
                                            display: "flex",
                                            flexDirection: "row",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            fontSize: "13px",
                                            color: "#6B6058",   
                                            fontWeight: "500"             
                                        }}
                                    >
                                        <span>0%</span>
                                        <span>50%</span>
                                        <span>100%</span>
                                    </div>                                                              
                                </div>
                            ) 
                        })()}                         
                    </div>                                        
                    {show_disks && (
                        <div 
                            className="details_disk_info_container"
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "start",
                                gap: "15px",
                                position: "absolute",
                                top: "275px",
                                width: "calc(200% + 20px)",
                                right: "0px",
                                borderRadius: "10px",
                                border: "1px solid #EDE8E1",
                                boxShadow: "0 1px 2px rgba(60,40,20,0.06), 0 20px 44px -14px rgba(120,70,20,0.28)",                                
                                backgroundColor: "#fff",
                                padding: "20px 20px",
                                boxSizing: "border-box"                                 
                            }}
                        >
                            <span
                                style={{
                                    display: "flex",
                                    flexDirection: 'row',
                                    alignItems: "center",
                                    gap: "10px",     
                                    width: "100%"                            
                                }}
                            >
                                <span
                                    style={{
                                        borderRadius: "10px",
                                        background: `linear-gradient(145deg, #FF9A4D, #FE630E)`,
                                        padding: "5px 10px",
                                        boxShadow: "0 8px 16px -6px rgba(242,106,27,0.55)",                                           
                                    }}
                                >
                                    <svg width="20" height="20" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M8 1C8 0.447715 8.44772 0 9 0H12C12.5523 0 13 0.447715 13 1V20H8V1Z" fill="#ffffff"/>
                                    <path d="M15 6C15 5.44772 15.4477 5 16 5H19C19.5523 5 20 5.44772 20 6V20H15V6Z" fill="#ffffff"/>
                                    <path d="M1 11C1 10.4477 1.44772 10 2 10H5C5.55228 10 6 10.4477 6 11V20H1V11Z" fill="#ffffff"/>
                                    <path d="M0 20H21V21H0V20Z" fill="#ffffff"/>
                                    </svg>
                                </span>
                                <span
                                    style={{
                                        fontSize: "15px",
                                        fontWeight: "500", 
                                        boxSizing: "border-box",  
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "start", gap: 2                                                                             
                                    }}                            
                                >
                                    Disk details
                                    <div 
                                        style={{
                                            fontSize: "12px",
                                            fontWeight: 400,                                            
                                        }}
                                    > 
                                        Usage per disk
                                    </div>                                    
                                </span>
                                <span
                                    style={{
                                        fontSize: "13px",
                                        fontWeight: 500,
                                        padding: "5px 15px",
                                        borderRadius: "999px",
                                        background: "#F6F0E8",
                                        color: "#3A322B",  
                                        marginLeft: "auto"                                    
                                    }}                                
                                >
                                    {disk_list.length} {" "} disks
                                </span>                                
                            </span>
                            <Divider color="#F0EAE2"/>
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "start",     
                                    gap: "5px",                            
                                    width: "100%",
                                    boxSizing: "border-box",
                                    height: "300px",
                                    overflowY: "auto",   
                                    paddingRight: "15px"                                 
                                }}
                            >                            
                                {disk_list.map((disk, index) => {
                                    let color = "#4caf50";
                                    if (disk.percent > 80) color = "#ff3b30";
                                    else if (disk.percent > 60) color = "#ff9500";
                                    else if (disk.percent > 30) color = "#ffd60a";

                                    return (
                                        <div 
                                            key={index} 
                                            className="disk"
                                            style={{
                                                display: "grid",
                                                gridTemplateColumns: "auto 1fr",
                                                gridTemplateAreas: "'left right'",
                                                alignItems: "center",
                                                width: "100%",
                                                columnGap: "20px",
                                                boxSizing: "border-box",                                                
                                            }}
                                        >
                                            <div 
                                                className="disk_header"
                                                style={{
                                                    gridArea: "left",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    fontSize: "13px",
                                                    gap: "20px",
                                                    textAlign: "start",
                                                    boxSizing: "border-box",                                                    
                                                }}
                                            >
                                                <span 
                                                    className="disk_label" 
                                                    style={{
                                                        overflow: "ellipsis", whiteSpace: "nowrap", overflow: "hidden",
                                                        width: "50px",
                                                        color: "#555",
                                                        fontWeight: "500",                                                        
                                                    }}
                                                >
                                                    {disk.name}
                                                </span>
                                                <span 
                                                    className="disk_space"
                                                    style={{
                                                        width: "150px",
                                                        color: "#555",
                                                        fontWeight: "500",                                                            
                                                    }}
                                                > 
                                                    [{(disk.used / 1024 / 1024 / 1024).toFixed(1)} GB / {(disk.total / 1024 / 1024 / 1024).toFixed(1)} GB]
                                                </span>
                                                <span 
                                                    className="disk_value" 
                                                    style={{ 
                                                        color: color,
                                                        width: "50px",
                                                        fontWeight: "500",
                                                        textAlign: "left",                                                        
                                                    }}
                                                >
                                                    {disk.percent.toFixed(0)}%
                                                </span>
                                            </div>

                                            <div 
                                                className="disk_bar"
                                                style={{
                                                    gridArea: "right",
                                                    width: "100%",
                                                    height: "10px",
                                                    backgroundColor: "#eeeeee",
                                                    borderRadius: "10px",   
                                                    overflow: "hidden",                                                    
                                                }}
                                            >
                                                <div 
                                                    className="disk_bar_fill" 
                                                    style={{ 
                                                        width: `${disk.percent}%`, background: color, 
                                                        height: "100%",
                                                        borderRadius: "10px",
                                                        transition: "width 0.35s ease",                                                        
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;