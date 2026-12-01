import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core"; // Tauri v2

export function useMemoryHistory(maxPoints = 100, intervalMs = 1000) {
    const [history, setHistory] = useState(() => Array(maxPoints).fill(0));

    useEffect(() => {
        const tick = async () => {
            const memory_info = await invoke("get_memory_info");
            const [total, used] = memory_info;
            const memory_usage_percentage = memory_info
                ? ((used / total) * 100).toFixed(2)
                : 0;
            const value = memory_usage_percentage
            setHistory((h) => [...h.slice(1), value]);
        };
        tick();
        const id = setInterval(tick, intervalMs);
        return () => clearInterval(id);
    }, [maxPoints, intervalMs]);

    return history;
}