import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { usePartnerStore } from "@/store/partnerStore";
import InvitePage from "./InvitePage";
import ChatPage from "./ChatPage";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserAdd01Icon, Share01Icon, UserIcon } from "@hugeicons/core-free-icons";

export default function HomePage() {
    const { user, signOut } = useAuthStore();
    const { hasPartner, partner, loading: partnerLoading, checkPartner } = usePartnerStore();
    const [showInvite, setShowInvite] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            checkPartner();
        }
    }, [user, checkPartner]);

    if (!user) {
        navigate("/signin");
        return null;
    }

    if (partnerLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading...</p>
                </div>
            </div>
        );
    }

    // If user has a partner, show chat
    if (hasPartner && partner) {
        return <ChatPage />;
    }

    // If user doesn't have a partner, show invite page
    if (showInvite) {
        return <InvitePage onBack={() => setShowInvite(false)} />;
    }

    // Default: Show welcome screen with options
    return (
        <div className="min-h-screen bg-romantic-cream dark:bg-gray-900">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-md mx-auto">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8">
                        <div className="text-center mb-8">
                            <div className="w-20 h-20 bg-gradient-to-br from-romantic-pink to-romantic-rose rounded-full flex items-center justify-center mx-auto mb-6">
                                <HugeiconsIcon icon={UserIcon} className="w-10 h-10 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                Welcome, {user.name}! 💕
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400">
                                {hasPartner && partner
                                    ? `Connected with ${partner.name}`
                                    : "Connect with your partner to start chatting"}
                            </p>
                        </div>

                        {/* Show partner info if connected */}
                        {hasPartner && partner && (
                            <div className="mb-6 p-4 bg-gradient-to-r from-romantic-pink/10 to-romantic-rose/10 dark:from-gray-700 dark:to-gray-700 rounded-xl border border-romantic-pink/20 dark:border-gray-600">
                                <div className="flex items-center space-x-3">
                                    {partner.avatar ? (
                                        <img
                                            src={partner.avatar}
                                            alt={partner.name}
                                            className="w-12 h-12 rounded-full border-2 border-romantic-pink"
                                        />
                                    ) : (
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-romantic-peach to-orange-400 flex items-center justify-center border-2 border-romantic-pink">
                                            <span className="text-lg text-white font-bold">
                                                {partner.name?.[0]?.toUpperCase() || "P"}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <p className="font-semibold text-gray-900 dark:text-white">{partner.name}</p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Your Partner</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="space-y-3">
                            {!hasPartner && (
                                <>
                                    <button
                                        onClick={() => navigate("/pair")}
                                        className="w-full bg-gradient-to-r from-romantic-pink to-romantic-rose hover:from-romantic-rose hover:to-romantic-pink text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-romantic-pink focus:ring-offset-2 shadow-lg hover:shadow-xl flex items-center justify-center"
                                    >
                                        <HugeiconsIcon icon={UserAdd01Icon} className="w-5 h-5 mr-2" />
                                        Enter Partner Code
                                    </button>

                                    <button
                                        onClick={() => setShowInvite(true)}
                                        className="w-full bg-white dark:bg-gray-700 border-2 border-romantic-pink text-romantic-pink dark:text-romantic-rose hover:bg-romantic-pink/10 dark:hover:bg-gray-600 font-semibold py-4 px-6 rounded-xl transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-romantic-pink focus:ring-offset-2 flex items-center justify-center"
                                    >
                                        <HugeiconsIcon icon={Share01Icon} className="w-5 h-5 mr-2" />
                                        Share My Code
                                    </button>
                                </>
                            )}

                            <button
                                onClick={() => navigate("/profile")}
                                className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold py-3 px-4 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                            >
                                Edit Profile
                            </button>

                            <button
                                onClick={async () => {
                                    await signOut();
                                    navigate("/signin");
                                }}
                                className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold py-3 px-4 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                            >
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
