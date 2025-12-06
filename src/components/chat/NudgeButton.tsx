import { useState, useEffect } from "react";
import { useChatStore } from "@/store/chatStore";
import { HugeiconsIcon } from "@hugeicons/react";
import { ThreeFinger05Icon } from "@hugeicons/core-free-icons";

interface NudgeButtonProps {
    partnerId: string | null;
}

export default function NudgeButton({ partnerId }: NudgeButtonProps) {
    const { sendNudge, lastNudgeTime } = useChatStore();
    const [cooldown, setCooldown] = useState(0);
    const NUDGE_COOLDOWN_SECONDS = 30;

    useEffect(() => {
        if (lastNudgeTime) {
            const now = Date.now();
            const elapsed = now - lastNudgeTime;
            const remaining = NUDGE_COOLDOWN_SECONDS * 1000 - elapsed;

            if (remaining > 0) {
                setCooldown(Math.ceil(remaining / 1000));
                const interval = setInterval(() => {
                    setCooldown(prev => {
                        if (prev <= 1) {
                            clearInterval(interval);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);
                return () => clearInterval(interval);
            } else {
                setCooldown(0);
            }
        }
    }, [lastNudgeTime]);

    const handleNudge = async () => {
        if (!partnerId || cooldown > 0) return;

        const { error } = await sendNudge(partnerId);
        if (error) {
            console.error("Failed to send nudge:", error.message);
        }
    };

    const isDisabled = !partnerId || cooldown > 0;

    return (
        <button
            onClick={handleNudge}
            disabled={isDisabled}
            className={`
                flex items-center justify-center w-10 h-10 rounded-xl
                transition-all duration-200
                ${
                    isDisabled
                        ? "bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                        : "bg-gradient-to-br from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white shadow-md hover:shadow-lg hover:scale-105"
                }
                active:scale-95
                focus:outline-none focus:ring-2 focus:ring-yellow-500/50
            `}
            title={cooldown > 0 ? `Nudge available in ${cooldown}s` : "Send a nudge"}
        >
            {cooldown > 0 ? (
                <span className="text-xs font-bold">{cooldown}</span>
            ) : (
                <HugeiconsIcon icon={ThreeFinger05Icon} className="w-5 h-5" />
            )}
        </button>
    );
}
