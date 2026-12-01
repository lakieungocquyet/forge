import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core"; // Tauri v2

export function useCpuHistory(maxPoints = 100, intervalMs = 1000) {
    const [history, setHistory] = useState(() => Array(maxPoints).fill(0));

    useEffect(() => {
        const tick = async () => {
            const cpu_info = await invoke("get_cpu_info");
            const [core_count, global_usage, cores] = cpu_info;
            const value = global_usage
            setHistory((h) => [...h.slice(1), value]);
        };
        tick();
        const id = setInterval(tick, intervalMs);
        return () => clearInterval(id);
    }, [maxPoints, intervalMs]);

    return history;
}