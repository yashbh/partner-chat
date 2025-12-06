import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { usePartnerStore } from "@/store/partnerStore";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserAdd01Icon, ArrowLeft01Icon, CheckmarkCircleIcon } from "@hugeicons/core-free-icons";

export default function PairPartnerPage() {
    const { user } = useAuthStore();
    const { acceptInvite, loading } = usePartnerStore();
    const [code, setCode] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Remove any whitespace
        const cleanCode = code.trim().replace(/\s+/g, "");

        if (!cleanCode) {
            setError("Please enter a partner code");
            return;
        }

        // Validate format (6 digits)
        if (!/^\d{6}$/.test(cleanCode)) {
            setError("Partner code must be 6 digits");
            return;
        }

        const { error: acceptError } = await acceptInvite(cleanCode);

        if (acceptError) {
            setError(acceptError.message || "Failed to connect with partner");
        } else {
            setSuccess(true);
            setTimeout(() => {
                navigate("/home");
            }, 2000);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-romantic-cream dark:bg-gray-900 px-4">
                <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8 text-center animate-fade-in">
                    <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 animate-heart-beat shadow-lg shadow-green-500/30">
                        <HugeiconsIcon icon={CheckmarkCircleIcon} className="w-10 h-10 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Partner Connected! 💕</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                        You're now connected with your partner. Redirecting to chat...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-romantic-cream dark:bg-gray-900 flex items-center justify-center px-4 py-8">
            <div className="max-w-md w-full">
                <button
                    onClick={() => navigate("/home")}
                    className="mb-6 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center group transition-colors"
                >
                    <HugeiconsIcon
                        icon={ArrowLeft01Icon}
                        className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform"
                    />
                    Back
                </button>

                <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8">
                    <div className="text-center mb-8">
                        <div className="w-20 h-20 bg-gradient-to-br from-romantic-pink to-romantic-rose rounded-full flex items-center justify-center mx-auto mb-6">
                            <HugeiconsIcon icon={UserAdd01Icon} className="w-10 h-10 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Connect with Partner</h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                            Enter your partner's code to start chatting together
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label
                                htmlFor="partnerCode"
                                className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2"
                            >
                                Partner Code
                            </label>
                            <input
                                id="partnerCode"
                                type="text"
                                value={code}
                                onChange={e => {
                                    // Only allow digits, max 6 characters
                                    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                                    setCode(value);
                                    setError(null);
                                }}
                                placeholder="000000"
                                maxLength={6}
                                className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-romantic-pink focus:border-transparent text-center text-3xl font-mono tracking-widest transition-all"
                                autoFocus
                                disabled={loading}
                            />
                            {error && (
                                <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center">
                                    <span className="mr-2">⚠️</span>
                                    {error}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !code.trim()}
                            className="w-full bg-gradient-to-r from-romantic-pink to-romantic-rose hover:from-romantic-rose hover:to-romantic-pink text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 focus:outline-none focus:ring-2 focus:ring-romantic-pink focus:ring-offset-2 shadow-lg hover:shadow-xl"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                    Connecting...
                                </span>
                            ) : (
                                "Connect with Partner"
                            )}
                        </button>
                    </form>

                    <div className="mt-6 bg-romantic-cream dark:bg-gray-700/50 border border-romantic-pink/20 dark:border-gray-600 rounded-xl p-4">
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                            <strong className="text-romantic-pink">💡 Tip:</strong> Ask your partner to share their
                            partner code with you. It's a short code they can find in their app.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
