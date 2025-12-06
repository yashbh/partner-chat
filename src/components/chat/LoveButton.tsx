import { useState } from "react";
import { useChatStore } from "@/store/chatStore";
import { usePartnerStore } from "@/store/partnerStore";
import { HugeiconsIcon } from "@hugeicons/react";
import { HeartAddIcon } from "@hugeicons/core-free-icons";

const loveMessages = [
    "I love you ❤️",
    "I love you so much 💕",
    "Love you! 💖",
    "I ❤️ you",
    "You mean everything to me 💗",
    "I'm so lucky to have you 💝",
    "Love you forever 💞",
    "You're my everything 💓"
];

export default function LoveButton() {
    const { sendMessage } = useChatStore();
    const { partner } = usePartnerStore();
    const [sending, setSending] = useState(false);
    const [showMessages, setShowMessages] = useState(false);

    const handleSendLove = async (message: string) => {
        if (!partner?.id || sending) return;

        setSending(true);
        setShowMessages(false);

        try {
            await sendMessage(message, partner.id);
        } catch (error) {
            console.error("Error sending love message:", error);
        } finally {
            setSending(false);
        }
    };

    const handleQuickLove = async () => {
        if (!partner?.id || sending) return;

        // Send a random love message
        const randomMessage = loveMessages[Math.floor(Math.random() * loveMessages.length)];
        await handleSendLove(randomMessage);
    };

    return (
        <div className="relative">
            <button
                onClick={() => setShowMessages(!showMessages)}
                disabled={sending}
                className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                title="Share love"
            >
                {sending ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                ) : (
                    <HugeiconsIcon icon={HeartAddIcon} className="w-5 h-5 text-white" />
                )}
            </button>

            {showMessages && (
                <>
                    <div
                        className="fixed inset-0 z-30 bg-black/10 backdrop-blur-sm"
                        onClick={() => setShowMessages(false)}
                    />
                    <div className="absolute bottom-full left-0 mb-3 bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-3 z-40 animate-fade-in min-w-[200px]">
                        <div className="flex items-center justify-between mb-3 px-2">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Share Love 💕</h3>
                            <button
                                onClick={() => setShowMessages(false)}
                                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            >
                                <span className="text-gray-400 text-lg">✕</span>
                            </button>
                        </div>
                        <div className="space-y-2">
                            <button
                                onClick={handleQuickLove}
                                disabled={sending}
                                className="w-full px-4 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 active:scale-95 text-sm"
                            >
                                💖 Quick Love
                            </button>
                            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto custom-scrollbar">
                                {loveMessages.map((msg, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleSendLove(msg)}
                                        disabled={sending}
                                        className="px-3 py-2 text-xs bg-pink-50 dark:bg-pink-900/20 hover:bg-pink-100 dark:hover:bg-pink-900/30 text-pink-700 dark:text-pink-300 rounded-lg transition-all disabled:opacity-50 active:scale-95 text-left"
                                    >
                                        {msg}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
