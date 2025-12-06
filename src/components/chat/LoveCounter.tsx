import { useEffect, useState, useRef } from "react";
import { useChatStore } from "@/store/chatStore";
import { usePartnerStore } from "@/store/partnerStore";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/services/firebase";
import { auth } from "@/services/firebase";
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

export default function LoveCounter() {
    const { messages, sendMessage } = useChatStore();
    const { partner } = usePartnerStore();
    const [loveCount, setLoveCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [showLoveMenu, setShowLoveMenu] = useState(false);
    const [sending, setSending] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setShowLoveMenu(false);
            }
        };

        if (showLoveMenu) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showLoveMenu]);

    useEffect(() => {
        const countLoveMessages = async () => {
            const user = auth.currentUser;
            if (!user) return;

            try {
                // Get partnership
                const partnersRef = collection(db, "partners");
                const q1 = query(partnersRef, where("user1_id", "==", user.uid), where("status", "==", "active"));
                const q2 = query(partnersRef, where("user2_id", "==", user.uid), where("status", "==", "active"));

                const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);

                let partnershipId: string | null = null;
                if (!snapshot1.empty) {
                    partnershipId = snapshot1.docs[0].id;
                } else if (!snapshot2.empty) {
                    partnershipId = snapshot2.docs[0].id;
                }

                if (!partnershipId) {
                    setLoading(false);
                    return;
                }

                // Count love messages from current messages
                const lovePatterns = [
                    /\bi\s+love\s+you\b/i,
                    /\bilu\b/i,
                    /\b❤️\b/,
                    /\b💕\b/,
                    /\b💖\b/,
                    /\b💗\b/,
                    /\b💝\b/,
                    /\b💞\b/,
                    /\b💓\b/,
                    /\b💟\b/,
                    /\blove\s+you\b/i,
                    /\b<3\b/,
                    /\b❤\b/
                ];

                const count = messages.filter(msg => {
                    const content = msg.content.toLowerCase();
                    return lovePatterns.some(pattern => pattern.test(content));
                }).length;

                setLoveCount(count);
            } catch (error) {
                console.error("Error counting love messages:", error);
            } finally {
                setLoading(false);
            }
        };

        countLoveMessages();
    }, [messages]);

    const handleSendLove = async (message: string) => {
        if (!partner?.id || sending) return;

        setSending(true);
        setShowLoveMenu(false);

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
        const randomMessage = loveMessages[Math.floor(Math.random() * loveMessages.length)];
        await handleSendLove(randomMessage);
    };

    if (loading) {
        return (
            <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                <span className="animate-pulse">❤️</span>
                <span>Counting...</span>
            </div>
        );
    }

    return (
        <div className="relative" ref={menuRef}>
            {loveCount === 0 ? (
                <button
                    onClick={() => setShowLoveMenu(!showLoveMenu)}
                    className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-pink-50/90 to-rose-50/90 dark:from-pink-900/40 dark:to-rose-900/40 rounded-full border border-pink-200/50 dark:border-pink-800/50 shadow-sm hover:scale-105 transition-transform cursor-pointer"
                >
                    <HugeiconsIcon icon={HeartAddIcon} className="w-4 h-4 text-pink-500 dark:text-pink-400" />
                    <span className="text-xs text-pink-600 dark:text-pink-400 font-semibold">Share Love</span>
                </button>
            ) : (
                <button
                    onClick={() => setShowLoveMenu(!showLoveMenu)}
                    className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-pink-50/90 to-rose-50/90 dark:from-pink-900/40 dark:to-rose-900/40 rounded-full border border-pink-200/50 dark:border-pink-800/50 shadow-sm animate-fade-in hover:scale-105 transition-transform cursor-pointer"
                >
                    <span className="text-lg animate-pulse">❤️</span>
                    <div className="flex flex-col items-start">
                        <span className="text-xs font-bold text-pink-600 dark:text-pink-400 leading-tight">
                            {loveCount} {loveCount === 1 ? "time" : "times"}
                        </span>
                        <span className="text-[10px] text-pink-500/70 dark:text-pink-400/70">Tap to share more</span>
                    </div>
                </button>
            )}

            {showLoveMenu && (
                <>
                    <div
                        className="fixed inset-0 z-30 bg-black/10 backdrop-blur-sm"
                        onClick={() => setShowLoveMenu(false)}
                    />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-3 z-50 animate-fade-in min-w-[240px]">
                        <div className="flex items-center justify-between mb-3 px-2">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                                Share Love 💕
                            </h3>
                            <button
                                onClick={() => setShowLoveMenu(false)}
                                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            >
                                <span className="text-gray-400 text-lg hover:text-gray-600 dark:hover:text-gray-300">
                                    ✕
                                </span>
                            </button>
                        </div>
                        <div className="space-y-2">
                            <button
                                onClick={handleQuickLove}
                                disabled={sending}
                                className="w-full px-4 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 active:scale-95 text-sm flex items-center justify-center space-x-2"
                            >
                                {sending ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                ) : (
                                    <>
                                        <span>💖</span>
                                        <span>Quick Love</span>
                                    </>
                                )}
                            </button>
                            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto custom-scrollbar">
                                {loveMessages.map((msg, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleSendLove(msg)}
                                        disabled={sending}
                                        className="px-3 py-2 text-xs bg-pink-50 dark:bg-pink-900/20 hover:bg-pink-100 dark:hover:bg-pink-900/30 text-pink-700 dark:text-pink-300 rounded-lg transition-all disabled:opacity-50 active:scale-95 text-left border border-pink-200/50 dark:border-pink-800/50"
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
