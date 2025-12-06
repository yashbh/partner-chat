import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/services/firebase";
import { auth } from "@/services/firebase";
import { usePartnerStore } from "@/store/partnerStore";
import type { DocumentSnapshot } from "firebase/firestore";

const moodEmojis: Record<string, string> = {
    happy: "😊",
    sad: "😢",
    sleepy: "😴",
    loving: "😍",
    cool: "😎",
    thinking: "🤔",
    frustrated: "😤",
    blessed: "🥰"
};

const moodColors: Record<string, string> = {
    happy: "from-yellow-400 to-orange-400",
    sad: "from-blue-400 to-indigo-400",
    sleepy: "from-indigo-400 to-purple-400",
    loving: "from-pink-400 to-rose-400",
    cool: "from-cyan-400 to-blue-400",
    thinking: "from-gray-400 to-slate-400",
    frustrated: "from-red-400 to-orange-400",
    blessed: "from-purple-400 to-pink-400"
};

const moodLabels: Record<string, string> = {
    happy: "Happy",
    sad: "Sad",
    sleepy: "Sleepy",
    loving: "Loving",
    cool: "Cool",
    thinking: "Thinking",
    frustrated: "Frustrated",
    blessed: "Blessed"
};

export default function PartnerMood() {
    const { partner } = usePartnerStore();
    const [partnerMood, setPartnerMood] = useState<{ mood: string; emoji: string; timestamp: string } | null>(null);

    useEffect(() => {
        const user = auth.currentUser;
        if (!user || !partner?.id) return;

        const moodRef = doc(db, "moods", `${partner.id}_${user.uid}`);

        const unsubscribe = onSnapshot(
            moodRef,
            (snapshot: DocumentSnapshot) => {
                if (snapshot.exists()) {
                    const data = snapshot.data();
                    setPartnerMood({
                        mood: data?.mood || "",
                        emoji: data?.emoji || "😊",
                        timestamp: data?.timestamp || ""
                    });
                } else {
                    setPartnerMood(null);
                }
            },
            error => {
                console.error("Mood listener error:", error);
            }
        );

        return () => unsubscribe();
    }, [partner?.id]);

    if (!partnerMood) return null;

    const moodTime = new Date(partnerMood.timestamp).getTime();
    const hoursAgo = (Date.now() - moodTime) / (1000 * 60 * 60);

    if (hoursAgo > 24) return null;

    const moodEmoji = moodEmojis[partnerMood.mood] || partnerMood.emoji || "😊";
    const moodColor = moodColors[partnerMood.mood] || "from-romantic-pink to-romantic-rose";
    const moodLabel = moodLabels[partnerMood.mood] || partnerMood.mood;

    return (
        <div className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-pink-50/80 via-purple-50/60 to-pink-50/80 dark:from-pink-900/30 dark:via-purple-900/20 dark:to-pink-900/30 rounded-full border border-pink-200/50 dark:border-pink-700/50 backdrop-blur-md shadow-sm animate-fade-in hover:scale-105 transition-transform duration-300 cursor-default">
            <div
                className={`w-8 h-8 rounded-full bg-gradient-to-br ${moodColor} flex items-center justify-center shadow-md animate-pulse-slow`}
            >
                <span className="text-lg animate-bounce">{moodEmoji}</span>
            </div>
            <div className="flex flex-col items-start">
                <span className="text-xs font-semibold text-pink-600 dark:text-pink-400 leading-tight">
                    {partner?.name} is {moodLabel}
                </span>
                <span className="text-[10px] text-pink-500/70 dark:text-pink-400/70">
                    {hoursAgo < 1 ? "Just now" : `${Math.floor(hoursAgo)}h ago`}
                </span>
            </div>
        </div>
    );
}
