import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { useAuthStore } from "@/store/authStore";
import SignUpPage from "@/pages/SignUpPage";
import SignInPage from "@/pages/SignInPage";
import HomePage from "@/pages/HomePage";
import InviteAcceptPage from "@/pages/InviteAcceptPage";
import ProfilePage from "@/pages/ProfilePage";
import PairPartnerPage from "@/pages/PairPartnerPage";
import BucketList from "@/components/bucketList/BucketList";
import "@/services/firebase"; // Initialize Firebase

function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { user, initialized, loading } = useAuthStore();

    if (!initialized || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/signin" replace />;
    }

    return <>{children}</>;
}

function App() {
    const { initialize } = useAuthStore();

    useEffect(() => {
        // Initialize auth
        initialize();

        // Initialize Capacitor if running on native platform
        if (Capacitor.isNativePlatform()) {
            import("@capacitor/app").then(({ App }) => {
                App.addListener("appStateChange", ({ isActive }) => {
                    console.log("App state changed. Is active?", isActive);
                });
            });
        }
    }, [initialize]);

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/signup" element={<SignUpPage />} />
                <Route path="/signin" element={<SignInPage />} />
                <Route
                    path="/invite/:code"
                    element={
                        <ProtectedRoute>
                            <InviteAcceptPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/home"
                    element={
                        <ProtectedRoute>
                            <HomePage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <ProfilePage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/pair"
                    element={
                        <ProtectedRoute>
                            <PairPartnerPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/bucket-list"
                    element={
                        <ProtectedRoute>
                            <BucketList />
                        </ProtectedRoute>
                    }
                />
                <Route path="/" element={<Navigate to="/home" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
