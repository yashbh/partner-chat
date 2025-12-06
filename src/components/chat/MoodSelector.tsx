import { useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/services/firebase";
import { auth } from "@/services/firebase";
import { usePartnerStore } from "@/store/partnerStore";

const moods = [
    {
        label: "Happy",
        value: "happy",
        color: "from-yellow-400 to-orange-400",
        emoji: "😊",
        bgColor: "bg-yellow-50 dark:bg-yellow-900/20"
    },
    {
        label: "Sad",
        value: "sad",
        color: "from-blue-400 to-indigo-400",
        emoji: "😢",
        bgColor: "bg-blue-50 dark:bg-blue-900/20"
    },
    {
        label: "Sleepy",
        value: "sleepy",
        color: "from-indigo-400 to-purple-400",
        emoji: "😴",
        bgColor: "bg-indigo-50 dark:bg-indigo-900/20"
    },
    {
        label: "Loving",
        value: "loving",
        color: "from-pink-400 to-rose-400",
        emoji: "😍",
        bgColor: "bg-pink-50 dark:bg-pink-900/20"
    },
    {
        label: "Cool",
        value: "cool",
        color: "from-cyan-400 to-blue-400",
        emoji: "😎",
        bgColor: "bg-cyan-50 dark:bg-cyan-900/20"
    },
    {
        label: "Thinking",
        value: "thinking",
        color: "from-gray-400 to-slate-400",
        emoji: "🤔",
        bgColor: "bg-gray-50 dark:bg-gray-700/50"
    },
    {
        label: "Frustrated",
        value: "frustrated",
        color: "from-red-400 to-orange-400",
        emoji: "😤",
        bgColor: "bg-red-50 dark:bg-red-900/20"
    },
    {
        label: "Blessed",
        value: "blessed",
        color: "from-purple-400 to-pink-400",
        emoji: "🥰",
        bgColor: "bg-purple-50 dark:bg-purple-900/20"
    }
];

export default function MoodSelector() {
    const { partner } = usePartnerStore();
    const [selectedMood, setSelectedMood] = useState<string | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [saving, setSaving] = useState(false);

    const handleMoodSelect = async (mood: (typeof moods)[0]) => {
        const user = auth.currentUser;
        if (!user || !partner?.id) return;

        setSaving(true);
        setSelectedMood(mood.value);
        setIsOpen(false);

        try {
            const moodRef = doc(db, "moods", `${user.uid}_${partner.id}`);
            await setDoc(
                moodRef,
                {
                    user_id: user.uid,
                    partner_id: partner.id,
                    mood: mood.value,
                    emoji: mood.emoji,
                    timestamp: new Date().toISOString()
                },
                { merge: true }
            );
        } catch (error) {
            console.error("Error saving mood:", error);
        } finally {
            setSaving(false);
        }
    };

    const currentMood = selectedMood ? moods.find(m => m.value === selectedMood) : moods[0];

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                disabled={saving}
                className={`
                    flex items-center justify-center w-10 h-10 rounded-xl
                    bg-gradient-to-br ${currentMood?.color || "from-romantic-pink to-romantic-rose"}
                    shadow-md hover:shadow-lg
                    transition-all duration-300
                    disabled:opacity-50
                    active:scale-95
                    group hover:scale-105
                `}
                title="Share your mood"
            >
                {saving ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                ) : (
                    <span className="text-xl group-hover:scale-110 transition-transform duration-200">
                        {currentMood?.emoji || "😊"}
                    </span>
                )}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
                    <div className="absolute bottom-full left-0 mb-3 bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-romantic-pink/30 dark:border-gray-700/50 p-4 z-50 animate-fade-in min-w-[300px]">
                        <div className="flex items-center justify-between mb-4 px-2">
                            <h3 className="text-base font-bold text-gray-900 dark:text-white bg-gradient-to-r from-romantic-pink to-romantic-rose bg-clip-text text-transparent">
                                How are you feeling? 💭
                            </h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            >
                                <span className="text-gray-400 text-lg hover:text-gray-600 dark:hover:text-gray-300">
                                    ✕
                                </span>
                            </button>
                        </div>
                        <div className="grid grid-cols-4 gap-3">
                            {moods.map(mood => (
                                <button
                                    key={mood.value}
                                    onClick={() => handleMoodSelect(mood)}
                                    className={`
                                        flex flex-col items-center justify-center space-y-2 p-3 rounded-2xl
                                        transition-all duration-300
                                        hover:scale-110 active:scale-95
                                        ${
                                            selectedMood === mood.value
                                                ? `bg-gradient-to-br ${mood.color} text-white shadow-lg scale-105`
                                                : `${
                                                      mood.bgColor
                                                  } text-gray-700 dark:text-gray-300 hover:shadow-md border border-transparent hover:border-${
                                                      mood.color.split("-")[1]
                                                  }-200 dark:hover:border-${mood.color.split("-")[1]}-700`
                                        }
                                    `}
                                    title={mood.label}
                                >
                                    <span className="text-3xl transform transition-transform duration-200 hover:scale-125">
                                        {mood.emoji}
                                    </span>
                                    <span className="text-[10px] font-semibold">{mood.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
