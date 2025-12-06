import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";
import type { Message } from "@/types/chat";
import { detectGreeting } from "@/utils/greetingDetector";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location03Icon } from "@hugeicons/core-free-icons";

interface MessageBubbleProps {
    message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
    const { user } = useAuthStore();
    const { retryMessage } = useChatStore();
    const isOwn = message.senderId === user?.id;
    const isNudge = message.isNudge || message.type === "nudge";

    const handleRetry = () => {
        if (message.status === "failed" && isOwn) {
            retryMessage(message.id, message.content, message.receiverId);
        }
    };

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);

        if (minutes < 1) return "Just now";
        if (minutes < 60) return `${minutes}m ago`;
        if (date.toDateString() === now.toDateString()) {
            return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        }
        return date.toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    };

    // Check if message is a greeting
    const greetingInfo = detectGreeting(message.content);
    const isGreeting = greetingInfo.isGreeting && greetingInfo.confidence > 0.7;

    // Nudge message has special styling
    if (isNudge) {
        return (
            <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-6 animate-fade-in px-2`}>
                <div
                    className={`
                        relative px-6 py-5 rounded-3xl max-w-xs shadow-lg transform hover:scale-105 transition-all
                        ${
                            isOwn
                                ? "bg-gradient-to-br from-romantic-pink to-romantic-rose text-white border-2 border-transparent"
                                : "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-2 border-romantic-gold animate-pulse"
                        }
                    `}
                >
                    <div className="flex items-center space-x-3">
                        <span className="text-3xl animate-bounce">👋</span>
                        <div>
                            <p className="font-bold text-base">{isOwn ? "You sent a nudge" : "Partner nudged you!"}</p>
                            <p className="text-xs opacity-90 mt-1 font-medium">{formatTime(message.timestamp)}</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Greeting message has special styling
    if (isGreeting) {
        const isMorning = greetingInfo.type === "morning";
        return (
            <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-6 animate-fade-in px-2`}>
                <div
                    className={`
                        relative px-6 py-5 rounded-3xl max-w-xs shadow-md
                        ${
                            isOwn
                                ? isMorning
                                    ? "bg-gradient-to-br from-yellow-100 to-orange-100 text-orange-900 border border-orange-200"
                                    : "bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-900 border border-indigo-200"
                                : isMorning
                                ? "bg-gradient-to-br from-orange-50 to-yellow-50 text-orange-900 border border-orange-100"
                                : "bg-gradient-to-br from-purple-50 to-indigo-50 text-indigo-900 border border-indigo-100"
                        }
                    `}
                >
                    <div className="flex items-center space-x-3">
                        <span className="text-3xl filter drop-shadow-sm">{isMorning ? "🌅" : "🌙"}</span>
                        <div>
                            <p className="font-bold text-base">{isMorning ? "Good Morning!" : "Good Night!"}</p>
                            <p className="text-xs opacity-75 mt-1 font-medium">{formatTime(message.timestamp)}</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3 group animate-slide-up`}>
            <div className={`max-w-[80%] md:max-w-[70%] ${isOwn ? "order-2" : "order-1"}`}>
                <div
                    className={`px-5 py-3.5 shadow-sm transition-all duration-200 ${
                        isOwn
                            ? message.status === "failed"
                                ? "bg-red-500 text-white rounded-2xl rounded-tr-sm"
                                : "bg-gradient-to-tr from-romantic-pink to-romantic-rose text-white rounded-2xl rounded-tr-sm"
                            : "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-2xl rounded-tl-sm border border-gray-100 dark:border-gray-700"
                    }`}
                >
                    {/* Check if message contains location link */}
                    {message.content.includes("📍") && message.content.includes("google.com/maps") ? (
                        <div className="space-y-3">
                            <p className="text-sm md:text-base whitespace-pre-wrap break-words font-medium">
                                {message.content.split("📍")[0] || "📍"}
                            </p>
                            <a
                                href={message.content.match(/https?:\/\/[^\s]+/)?.[0] || "#"}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                                    isOwn
                                        ? "bg-white/20 hover:bg-white/30 text-white border border-white/20"
                                        : "bg-romantic-cream dark:bg-gray-700 hover:bg-romantic-peach/20 dark:hover:bg-gray-600 text-romantic-rose dark:text-romantic-pink border border-romantic-pink/20"
                                }`}
                            >
                                <div className="flex items-center space-x-2">
                                    <HugeiconsIcon icon={Location03Icon} className="w-5 h-5 flex-shrink-0" />
                                    <span className="text-sm font-bold">Location</span>
                                </div>
                                <span className="text-xs opacity-90 ml-2">Open Map →</span>
                            </a>
                        </div>
                    ) : (
                        <p className="text-sm md:text-base whitespace-pre-wrap break-words leading-relaxed selection:bg-white/30">
                            {message.content}
                        </p>
                    )}
                </div>
                <div
                    className={`text-[10px] md:text-xs mt-1.5 px-1 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                        isOwn ? "text-right text-gray-400 justify-end" : "text-left text-gray-400"
                    }`}
                >
                    <span className="font-medium">{formatTime(message.timestamp)}</span>
                    {isOwn && (
                        <>
                            {message.status === "sending" && (
                                <span className="opacity-70 animate-pulse" title="Sending...">
                                    ⏳
                                </span>
                            )}
                            {message.status === "sent" && (
                                <span className="opacity-70 font-bold" title="Sent">
                                    ✓
                                </span>
                            )}
                            {message.status === "delivered" && (
                                <span className="opacity-70 font-bold tracking-tighter" title="Delivered">
                                    ✓✓
                                </span>
                            )}
                            {message.status === "read" && (
                                <span className="text-romantic-pink font-bold tracking-tighter" title="Read">
                                    ✓✓
                                </span>
                            )}
                            {message.status === "failed" && (
                                <button
                                    onClick={handleRetry}
                                    className="flex items-center gap-1 text-red-500 hover:text-red-600 font-medium transition-colors"
                                    title="Failed to send. Click to retry."
                                >
                                    <span>⚠️</span>
                                    <span className="underline">Retry</span>
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
