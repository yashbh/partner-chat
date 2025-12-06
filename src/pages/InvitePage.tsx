import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { generateInviteCode, formatInviteCode } from "@/services/inviteService";
import { HugeiconsIcon } from "@hugeicons/react";
import { Copy01Icon, CheckmarkCircleIcon, ArrowLeft01Icon, Share01Icon } from "@hugeicons/core-free-icons";

interface InvitePageProps {
    onBack: () => void;
}

export default function InvitePage({ onBack }: InvitePageProps) {
    const { user } = useAuthStore();
    const [copied, setCopied] = useState(false);
    const [inviteCode, setInviteCode] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadInviteCode = async () => {
            if (!user) return;

            setLoading(true);
            setError(null);
            try {
                const code = await generateInviteCode(user.id);
                if (code) {
                    setInviteCode(code);
                } else {
                    setError("Failed to generate invite code. Please try again.");
                }
            } catch (error: any) {
                console.error("Failed to generate invite code:", error);
                setError(error.message || "Failed to generate invite code. Please check Firestore permissions.");
            } finally {
                setLoading(false);
            }
        };

        loadInviteCode();
    }, [user]);

    if (!user) return null;

    const formattedCode = inviteCode ? formatInviteCode(inviteCode) : "------";

    const handleCopy = async () => {
        if (!inviteCode) return;

        try {
            // Copy the actual code without formatting
            await navigator.clipboard.writeText(inviteCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy:", err);
            setError("Failed to copy code. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-romantic-cream dark:bg-gray-900 px-4 py-8">
            <div className="max-w-md mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8">
                    <button
                        onClick={onBack}
                        className="mb-6 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center group transition-colors"
                    >
                        <HugeiconsIcon
                            icon={ArrowLeft01Icon}
                            className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform"
                        />
                        Back
                    </button>

                    <div className="text-center mb-8">
                        <div className="w-20 h-20 bg-gradient-to-br from-romantic-pink to-romantic-rose rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-romantic-pink/30">
                            <HugeiconsIcon icon={Share01Icon} className="w-10 h-10 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your Partner Code</h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                            Share this code with your partner to connect
                        </p>
                    </div>

                    <div className="space-y-6">
                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                                <p className="text-xs text-red-500 dark:text-red-500 mt-2">
                                    Make sure Firestore rules allow creating invite codes. Check
                                    FIRESTORE_RULES_INVITE_CODES.md
                                </p>
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                                Partner Code
                            </label>
                            <div className="relative">
                                <div className="flex items-center gap-3 bg-gradient-to-r from-romantic-pink/10 to-romantic-rose/10 dark:from-gray-700 dark:to-gray-700 rounded-xl p-4 border-2 border-romantic-pink/20 dark:border-gray-600">
                                    {loading ? (
                                        <div className="flex-1 text-center">
                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-romantic-pink mx-auto"></div>
                                            <p className="text-xs text-gray-500 mt-2">Generating code...</p>
                                        </div>
                                    ) : inviteCode ? (
                                        <code
                                            className="flex-1 text-center text-3xl font-mono font-bold tracking-widest text-gray-900 dark:text-white select-all cursor-pointer"
                                            onClick={handleCopy}
                                        >
                                            {formattedCode}
                                        </code>
                                    ) : (
                                        <code className="flex-1 text-center text-3xl font-mono font-bold tracking-widest text-gray-400 dark:text-gray-600">
                                            ------
                                        </code>
                                    )}
                                    <button
                                        onClick={handleCopy}
                                        disabled={loading || !inviteCode}
                                        className="p-2 rounded-lg bg-romantic-pink hover:bg-romantic-rose text-white transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                                        title={inviteCode ? "Copy code" : "Code not available"}
                                    >
                                        {copied ? (
                                            <HugeiconsIcon icon={CheckmarkCircleIcon} className="w-5 h-5" />
                                        ) : (
                                            <HugeiconsIcon icon={Copy01Icon} className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                                {copied && inviteCode && (
                                    <p className="mt-3 text-sm text-green-600 dark:text-green-400 flex items-center justify-center animate-fade-in">
                                        <HugeiconsIcon icon={CheckmarkCircleIcon} className="w-4 h-4 mr-2" />
                                        Code copied to clipboard!
                                    </p>
                                )}
                                {!loading && !inviteCode && !error && (
                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center">
                                        Click the button below to retry
                                    </p>
                                )}
                            </div>
                        </div>

                        {!loading && !inviteCode && (
                            <button
                                onClick={async () => {
                                    if (!user) return;
                                    setLoading(true);
                                    setError(null);
                                    try {
                                        const code = await generateInviteCode(user.id);
                                        if (code) {
                                            setInviteCode(code);
                                        } else {
                                            setError("Failed to generate invite code. Please try again.");
                                        }
                                    } catch (error: any) {
                                        console.error("Failed to generate invite code:", error);
                                        setError(
                                            error.message ||
                                                "Failed to generate invite code. Please check Firestore permissions."
                                        );
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                                className="w-full bg-gradient-to-r from-romantic-pink to-romantic-rose hover:from-romantic-rose hover:to-romantic-pink text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 active:scale-95"
                            >
                                Generate Code
                            </button>
                        )}
                        <div className="bg-romantic-cream dark:bg-gray-700/50 border border-romantic-pink/20 dark:border-gray-600 rounded-xl p-4">
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                <strong className="text-romantic-pink">💡 How it works:</strong>
                                <br />
                                1. Copy your partner code above
                                <br />
                                2. Share it with your partner (via text, email, etc.)
                                <br />
                                3. They enter it in their app to connect
                                <br />
                                4. Once connected, you can start chatting! 💕
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
