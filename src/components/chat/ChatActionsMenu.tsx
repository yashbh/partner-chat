import { useState, useRef, useEffect } from "react";
import { usePartnerStore } from "@/store/partnerStore";
import MoodSelector from "@/components/chat/MoodSelector";
import LocationButton from "@/components/chat/LocationButton";
import NudgeButton from "@/components/chat/NudgeButton";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";

export default function ChatActionsMenu() {
    const { partner } = usePartnerStore();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    if (!partner?.id) return null;

    return (
        <div className="relative" ref={menuRef}>
            {/* Floating Action Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    fixed bottom-20 right-4 md:bottom-24 md:right-6
                    w-14 h-14 rounded-full
                    bg-gradient-to-br from-pink-500 to-rose-500
                    shadow-lg shadow-pink-500/50
                    hover:shadow-xl hover:shadow-pink-500/60
                    active:scale-95
                    transition-all duration-300
                    flex items-center justify-center
                    z-40
                    ${isOpen ? "rotate-45 bg-gradient-to-br from-rose-500 to-pink-500" : ""}
                `}
                aria-label="More options"
            >
                {isOpen ? (
                    <HugeiconsIcon
                        icon={Cancel01Icon}
                        className="w-6 h-6 text-white transition-transform duration-300"
                    />
                ) : (
                    <HugeiconsIcon icon={Add01Icon} className="w-6 h-6 text-white transition-transform duration-300" />
                )}
            </button>

            {/* Expandable Menu */}
            <div
                className={`
                    fixed bottom-32 right-4 md:bottom-36 md:right-6
                    flex flex-col items-end space-y-3
                    transition-all duration-300 ease-out
                    z-30
                    ${
                        isOpen
                            ? "opacity-100 translate-y-0 pointer-events-auto"
                            : "opacity-0 translate-y-4 pointer-events-none"
                    }
                `}
            >
                {/* Mood Button */}
                <div
                    className={`
                        transform transition-all duration-300 ease-out
                        ${isOpen ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"}
                        ${isOpen ? "delay-100" : ""}
                    `}
                >
                    <div className="bg-white dark:bg-gray-800 rounded-full shadow-lg p-2">
                        <MoodSelector />
                    </div>
                </div>

                {/* Location Button */}
                <div
                    className={`
                        transform transition-all duration-300 ease-out
                        ${isOpen ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"}
                        ${isOpen ? "delay-150" : ""}
                    `}
                >
                    <div className="bg-white dark:bg-gray-800 rounded-full shadow-lg p-2">
                        <LocationButton />
                    </div>
                </div>

                {/* Nudge Button */}
                <div
                    className={`
                        transform transition-all duration-300 ease-out
                        ${isOpen ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"}
                        ${isOpen ? "delay-200" : ""}
                    `}
                >
                    <div className="bg-white dark:bg-gray-800 rounded-full shadow-lg p-2">
                        <NudgeButton partnerId={partner.id} />
                    </div>
                </div>
            </div>

            {/* Backdrop */}
            {isOpen && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-20" onClick={() => setIsOpen(false)} />
            )}
        </div>
    );
}
