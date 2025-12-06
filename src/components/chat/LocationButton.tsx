import { useState } from "react";
import { useChatStore } from "@/store/chatStore";
import { usePartnerStore } from "@/store/partnerStore";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location10Icon } from "@hugeicons/core-free-icons";

export default function LocationButton() {
    const { sendMessage } = useChatStore();
    const { partner } = usePartnerStore();
    const [isGettingLocation, setIsGettingLocation] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleShareLocation = async () => {
        if (!partner?.id) return;

        setIsGettingLocation(true);
        setError(null);

        try {
            // Get current location
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                if (!navigator.geolocation) {
                    reject(new Error("Geolocation is not supported by your browser"));
                    return;
                }

                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    timeout: 10000,
                    enableHighAccuracy: true
                });
            });

            const { latitude, longitude } = position.coords;

            // Create Google Maps link
            const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
            const locationMessage = `📍 My location: ${mapsUrl}`;

            // Send location message
            await sendMessage(locationMessage, partner.id);
        } catch (err: any) {
            console.error("Error getting location:", err);
            setError(err.message || "Failed to get location");
            setTimeout(() => setError(null), 3000);
        } finally {
            setIsGettingLocation(false);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={handleShareLocation}
                disabled={isGettingLocation}
                className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-400 hover:from-green-500 hover:to-emerald-500 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                title="Share your location"
            >
                {isGettingLocation ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                ) : (
                    <HugeiconsIcon icon={Location10Icon} className="w-5 h-5 text-white" />
                )}
            </button>
            {error && (
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-xs whitespace-nowrap z-50 shadow-lg animate-fade-in">
                    {error}
                </div>
            )}
        </div>
    );
}
