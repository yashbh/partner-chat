import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { usePartnerStore } from "@/store/partnerStore";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircleIcon, UserAdd01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

export default function InviteAcceptPage() {
    const { code } = useParams<{ code: string }>();
    const { user } = useAuthStore();
    const { acceptInvite, loading } = usePartnerStore();
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            // Redirect to sign in, then come back
            navigate(`/signin?redirect=/invite/${code}`);
            return;
        }

        if (!code) {
            setError("Invalid invite code");
            return;
        }

        // Debug: log the code to help troubleshoot
        console.log("Invite code received:", code);

        // Auto-accept invite if user is logged in
        if (user && code && !success && !loading) {
            handleAccept();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, code]);

    const handleAccept = async () => {
        if (!code) {
            setError("Invalid invite code");
            return;
        }

        setError(null);
        // React Router may have already decoded the URL, but we'll let the store handle it
        const { error: acceptError } = await acceptInvite(code);

        if (acceptError) {
            setError(acceptError.message || "Failed to accept invite");
        } else {
            setSuccess(true);
            setTimeout(() => {
                navigate("/home");
            }, 2000);
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <p className="text-gray-600 dark:text-gray-400">Redirecting to sign in...</p>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-romantic-cream dark:bg-gray-950 px-4">
                <div className="max-w-md w-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-100/50 dark:border-gray-700/50 p-8 text-center animate-fade-in">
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
        <div className="min-h-screen flex items-center justify-center bg-romantic-cream dark:bg-gray-950 px-4">
            <div className="max-w-md w-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-100/50 dark:border-gray-700/50 p-8">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-romantic-pink to-romantic-rose rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-romantic-pink/30">
                        <HugeiconsIcon icon={UserAdd01Icon} className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">
                        Accept Partner Invite
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">Connect with your partner to start chatting</p>
                </div>

                {error && (
                    <div className="bg-red-50/50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-sm mb-4 backdrop-blur-sm animate-fade-in">
                        {error}
                        {code && <p className="mt-2 text-xs opacity-75">Code: {code.substring(0, 20)}...</p>}
                    </div>
                )}

                <button
                    onClick={handleAccept}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-romantic-pink to-romantic-rose hover:from-romantic-rose hover:to-romantic-pink text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-romantic-pink/25 hover:shadow-romantic-pink/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-romantic-pink focus:ring-offset-2 flex items-center justify-center space-x-2 group"
                >
                    <span>{loading ? "Connecting..." : "Accept Invite"}</span>
                    {!loading && (
                        <HugeiconsIcon
                            icon={ArrowRight01Icon}
                            className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                        />
                    )}
                </button>
            </div>
        </div>
    );
}
