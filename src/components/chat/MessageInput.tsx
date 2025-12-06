import { useState, useRef, useEffect } from "react";
import { usePartnerStore } from "@/store/partnerStore";
import { useChatStore } from "@/store/chatStore";
import { auth } from "@/services/firebase";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlaneIcon, AddSquareIcon } from "@hugeicons/core-free-icons";
import MoodSelector from "@/components/chat/MoodSelector";
import LocationButton from "@/components/chat/LocationButton";
import NudgeButton from "@/components/chat/NudgeButton";
import LoveButton from "@/components/chat/LoveButton";

interface MessageInputProps {
    onSend: (content: string) => void;
    sending: boolean;
}

export default function MessageInput({ onSend, sending }: MessageInputProps) {
    const [message, setMessage] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [showActions, setShowActions] = useState(false);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const actionsRef = useRef<HTMLDivElement>(null);
    const { partner } = usePartnerStore();
    const { updateTypingStatus } = useChatStore();

    // Close actions menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
                setShowActions(false);
            }
        };

        if (showActions) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showActions]);

    const handleSend = () => {
        if (!message.trim()) return;

        const content = message.trim();
        setMessage("");
        setIsTyping(false);

        // Clear typing indicator
        if (partner?.id && auth.currentUser) {
            updateTypingStatus(partner.id, false);
        }

        // Send message asynchronously (don't wait)
        onSend(content);
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setMessage(value);

        // Send typing indicator
        if (value.length > 0 && !isTyping && partner?.id && auth.currentUser) {
            setIsTyping(true);
            updateTypingStatus(partner.id, true);
        }

        // Clear typing indicator after 3 seconds of no typing
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            if (partner?.id && auth.currentUser) {
                updateTypingStatus(partner.id, false);
            }
        }, 3000);
    };

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    return (
        <div className="relative" ref={actionsRef}>
            <div className="flex items-center space-x-2 bg-white dark:bg-gray-800 rounded-full px-4 py-2.5 shadow-md border border-gray-200 dark:border-gray-700 hover:border-pink-300 dark:hover:border-pink-500/50 transition-all duration-300">
                {/* Add Button */}
                <button
                    onClick={() => setShowActions(!showActions)}
                    className="flex items-center justify-center w-9 h-9 rounded-full bg-pink-50 dark:bg-pink-900/20 hover:bg-pink-100 dark:hover:bg-pink-900/30 text-pink-500 dark:text-pink-400 transition-all duration-200 active:scale-95"
                    title="More options"
                >
                    <HugeiconsIcon
                        icon={AddSquareIcon}
                        className={`w-5 h-5 transition-transform duration-300 ${showActions ? "rotate-45" : ""}`}
                    />
                </button>

                {/* Message Input */}
                <input
                    type="text"
                    value={message}
                    onChange={handleChange}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none text-sm md:text-base py-1"
                    disabled={sending}
                />

                {/* Send Button */}
                <button
                    onClick={handleSend}
                    disabled={!message.trim()}
                    className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 hover:scale-110 active:scale-95 text-white shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                >
                    <HugeiconsIcon icon={PlaneIcon} className={`w-5 h-5 ${message.trim() ? "animate-pulse" : ""}`} />
                </button>
            </div>

            {/* Actions Menu */}
            {showActions && (
                <>
                    <div
                        className="fixed inset-0 z-30 bg-black/10 backdrop-blur-sm"
                        onClick={() => setShowActions(false)}
                    />
                    <div className="absolute bottom-full left-0 mb-3 bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-3 z-40 animate-fade-in">
                        <div className="flex items-center space-x-2">
                            <LoveButton />
                            <MoodSelector />
                            <LocationButton />
                            {partner?.id && <NudgeButton partnerId={partner.id} />}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
