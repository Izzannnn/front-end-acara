import { useEffect, useState } from "react";
import { secondsLeft } from "@/utils/order";

// Hitung mundur dari expiredAt server. Saat habis, status final tetap diambil dari server.
const useCountdown = (expiredAt: string | undefined) => {
    const [seconds, setSeconds] = useState(() => secondsLeft(expiredAt));
    useEffect(() => {
        setSeconds(secondsLeft(expiredAt));
        const id = setInterval(() => setSeconds(secondsLeft(expiredAt)), 1000);
        return () => clearInterval(id);
    }, [expiredAt]);
    return seconds;
};

export default useCountdown;
