import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { usePartnerStore } from "@/store/partnerStore";
import { useChatStore } from "@/store/chatStore";
import MessageBubble from "@/components/chat/MessageBubble";
import MessageInput from "@/components/chat/MessageInput";
import LoveCounter from "@/components/chat/LoveCounter";
import PartnerMood from "@/components/chat/PartnerMood";
import { HugeiconsIcon } from "@hugeicons/react";
import { Logout01Icon, BubbleChatIcon, CheckListIcon } from "@hugeicons/core-free-icons";

export default function ChatPage() {
    const { signOut, user } = useAuthStore();
    const { partner, partnerId } = usePartnerStore();
    const navigate = useNavigate();
    const {
        messages,
        loading,
        partnerTyping,
        partnerOnline,
        loadMessages,
        sendMessage,
        subscribeToMessages,
        subscribeToPresence,
        subscribeToTyping,
        startPolling,
        cleanup
    } = useChatStore();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!partner?.id || !partnerId) return;

        // Load messages first
        loadMessages(partner.id).then(() => {
            // After loading, subscribe to real-time updates
            subscribeToMessages(partner.id);
            subscribeToPresence(partner.id);
            subscribeToTyping(partner.id);

            // Start polling as backup (will stop if subscription works)
            startPolling(partner.id);
        });

        // Cleanup on unmount
        return () => {
            cleanup();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [partner?.id, partnerId]);

    // Scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Check for new nudges
    useEffect(() => {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage && lastMessage.isNudge && lastMessage.senderId !== user?.id) {
            console.log("👋 Nudge received from partner!");
        }
    }, [messages, user?.id]);

    const handleSendMessage = async (content: string) => {
        if (!partner?.id) return;
        await sendMessage(content, partner.id);
    };

    return (
        <div
            className="min-h-screen flex flex-col font-sans transition-colors duration-300 relative"
            style={{
                backgroundImage: "url('/icons/diamond-sunset.svg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                backgroundAttachment: "fixed"
            }}
        >
            {/* Overlay for better readability */}
            <div className="absolute inset-0 bg-white/60 dark:bg-gray-900/70 backdrop-blur-[0.5px] pointer-events-none z-0" />
            {/* Header */}
            <header className="fixed top-0 w-full z-20 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border-b border-pink-100/50 dark:border-gray-700/50 px-4 py-3 shadow-sm transition-all duration-300">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <button
                            onClick={() => navigate("/profile")}
                            className="flex items-center space-x-3 group outline-none"
                        >
                            <div className="relative">
                                {user?.avatar ? (
                                    <img
                                        src={user.avatar}
                                        alt={user.name}
                                        className="w-10 h-10 rounded-full object-cover border-2 border-romantic-pink dark:border-romantic-rose shadow-sm group-hover:scale-105 transition-transform"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-romantic-pink to-romantic-rose text-white flex items-center justify-center font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
                                        {user?.name?.[0]?.toUpperCase() || "U"}
                                    </div>
                                )}
                                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                            </div>

                            {/* Partner Avatar (Overlapping or next to user) */}
                            <div className="relative -ml-2 group-hover:ml-0 transition-all duration-300">
                                {partner?.avatar ? (
                                    <img
                                        src={partner.avatar}
                                        alt={partner.name}
                                        className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-gray-800 shadow-sm ring-2 ring-romantic-peach dark:ring-romantic-rose"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-romantic-peach to-orange-400 text-white flex items-center justify-center font-bold text-lg border-2 border-white dark:border-gray-800 shadow-sm ring-2 ring-romantic-peach dark:ring-romantic-rose">
                                        {partner?.name?.[0]?.toUpperCase() || "P"}
                                    </div>
                                )}
                                <div
                                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${
                                        partnerOnline ? "bg-green-500" : "bg-gray-400"
                                    }`}
                                ></div>
                            </div>

                            <div className="flex flex-col items-start ml-2">
                                <h1 className="font-bold text-gray-800 dark:text-gray-100 text-sm md:text-base leading-tight">
                                    {partner?.name || "Partner"}
                                </h1>
                                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center h-4">
                                    {partnerTyping ? (
                                        <span className="text-pink-500 dark:text-pink-400 font-medium animate-pulse">
                                            typing...
                                        </span>
                                    ) : partnerOnline ? (
                                        "Online"
                                    ) : (
                                        "Offline"
                                    )}
                                </span>
                            </div>
                        </button>
                    </div>

                    <div className="flex items-center space-x-2">
                        <PartnerMood />
                        <button
                            onClick={() => navigate("/bucket-list")}
                            className="p-2 rounded-full text-gray-500 hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:text-pink-500 dark:hover:text-pink-400 transition-colors active:scale-95"
                            title="Bucket List"
                        >
                            <HugeiconsIcon icon={CheckListIcon} className="w-5 h-5" />
                        </button>
                        <button
                            onClick={async () => {
                                await signOut();
                            }}
                            className="p-2 rounded-full text-gray-500 hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:text-pink-500 dark:hover:text-pink-400 transition-colors active:scale-95"
                            title="Sign out"
                        >
                            <HugeiconsIcon icon={Logout01Icon} className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Chat Messages Area */}
            <div className="flex-1 overflow-y-auto pt-20 pb-24 px-4 scroll-smooth custom-scrollbar relative z-10">
                <div className="max-w-2xl mx-auto space-y-6">
                    {loading && messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center space-y-4 py-20">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-romantic-pink"></div>
                            <p className="text-gray-400 text-sm">Loading memories...</p>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
                            <div className="w-32 h-32 bg-pink-100/50 dark:bg-pink-900/20 rounded-full flex items-center justify-center mb-6 animate-heart-beat">
                                <HugeiconsIcon
                                    icon={BubbleChatIcon}
                                    className="w-16 h-16 text-pink-500 dark:text-pink-400"
                                />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">No messages yet</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-center max-w-xs">
                                Send a message to start writing your story with {partner?.name} 💕
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Date separators could go here */}
                            {messages.map(message => (
                                <MessageBubble key={message.id} message={message} />
                            ))}
                            <div ref={messagesEndRef} className="h-4" />
                        </>
                    )}
                </div>
            </div>

            {/* Message Input Area */}
            <div className="fixed bottom-0 w-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border-t border-pink-100/50 dark:border-gray-700/50 px-4 py-4 z-20 pb-safe-bottom shadow-lg">
                <div className="max-w-3xl mx-auto flex flex-col space-y-3">
                    <div className="flex justify-center -mt-6 mb-1 pointer-events-none">
                        <div className="pointer-events-auto bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full px-5 py-2 shadow-md border border-pink-100/50 dark:border-gray-700/50">
                            <LoveCounter />
                        </div>
                    </div>
                    <MessageInput onSend={handleSendMessage} sending={false} />
                </div>
            </div>
        </div>
    );
}
