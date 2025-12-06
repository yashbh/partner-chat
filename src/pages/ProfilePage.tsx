import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "@/services/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/services/firebase";
import { updateProfile } from "firebase/auth";
import { auth } from "@/services/firebase";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, Camera01Icon, Cancel01Icon, UserEditIcon } from "@hugeicons/core-free-icons";

export default function ProfilePage() {
    const { user, updateUserProfile } = useAuthStore();
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (user) {
            setName(user.name || "");
            setAvatarPreview(user.avatar || null);
        }
    }, [user]);

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith("image/")) {
            setError("Please select an image file");
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5MB");
            return;
        }

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setAvatarPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
        setError(null);
    };

    const handleRemoveImage = () => {
        setAvatarPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        setError(null);
        setSuccess(false);
        setSaving(true);

        try {
            let avatarUrl = user.avatar || null;
            let avatarPath: string | null = null;

            // Upload new image if selected
            if (avatarPreview && avatarPreview !== user.avatar) {
                setUploading(true);

                // If it's a data URL (new image), upload it
                if (avatarPreview.startsWith("data:")) {
                    const file = await dataURLtoFile(avatarPreview, `avatar-${user.id}.jpg`);

                    // Delete old avatar if exists (extract path from URL if it's a full URL)
                    if (user.avatar) {
                        try {
                            // If avatar is a full URL, extract the path
                            // Firebase Storage URLs look like: https://firebasestorage.googleapis.com/v0/b/bucket/o/path?alt=media
                            let oldAvatarPath = user.avatar;
                            if (user.avatar.includes("firebasestorage.googleapis.com")) {
                                // Extract path from URL
                                const urlMatch = user.avatar.match(/\/o\/(.+?)\?/);
                                if (urlMatch) {
                                    oldAvatarPath = decodeURIComponent(urlMatch[1]);
                                }
                            }
                            const oldAvatarRef = ref(storage, oldAvatarPath);
                            await deleteObject(oldAvatarRef);
                        } catch (err) {
                            console.warn("Could not delete old avatar:", err);
                        }
                    }

                    // Upload new avatar
                    avatarPath = `avatars/${user.id}/${Date.now()}.jpg`;
                    const avatarRef = ref(storage, avatarPath);
                    await uploadBytes(avatarRef, file);
                    avatarUrl = await getDownloadURL(avatarRef);
                }
                setUploading(false);
            } else if (!avatarPreview && user.avatar) {
                // User removed avatar
                try {
                    // Extract path from URL if it's a full URL
                    let oldAvatarPath = user.avatar;
                    if (user.avatar.includes("firebasestorage.googleapis.com")) {
                        const urlMatch = user.avatar.match(/\/o\/(.+?)\?/);
                        if (urlMatch) {
                            oldAvatarPath = decodeURIComponent(urlMatch[1]);
                        }
                    }
                    const oldAvatarRef = ref(storage, oldAvatarPath);
                    await deleteObject(oldAvatarRef);
                } catch (err) {
                    console.warn("Could not delete old avatar:", err);
                }
                avatarUrl = null;
            }

            // Update Firestore
            const userRef = doc(db, "users", user.id);
            await updateDoc(userRef, {
                name: name.trim(),
                avatar_url: avatarUrl,
                updated_at: new Date().toISOString()
            });

            // Update Firebase Auth profile
            const currentUser = auth.currentUser;
            if (currentUser) {
                await updateProfile(currentUser, {
                    displayName: name.trim(),
                    photoURL: avatarUrl || undefined
                });
            }

            // Update local state
            await updateUserProfile({
                name: name.trim(),
                avatar: avatarUrl || undefined
            });

            // Refresh partner data so they see the updated profile
            // The partner store will automatically refresh when they check partner status
            // For now, we'll just show success - partner will see update on next page load or refresh

            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
            }, 3000);
        } catch (err: any) {
            console.error("Error updating profile:", err);
            setError(err.message || "Failed to update profile");
        } finally {
            setSaving(false);
            setUploading(false);
        }
    };

    const dataURLtoFile = (dataurl: string, filename: string): Promise<File> => {
        return new Promise(resolve => {
            const arr = dataurl.split(",");
            const mime = arr[0].match(/:(.*?);/)?.[1] || "image/jpeg";
            const bstr = atob(arr[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            while (n--) {
                u8arr[n] = bstr.charCodeAt(n);
            }
            resolve(new File([u8arr], filename, { type: mime }));
        });
    };

    if (!user) {
        navigate("/signin");
        return null;
    }

    return (
        <div className="min-h-screen bg-romantic-cream dark:bg-gray-950">
            <div className="max-w-2xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate("/home")}
                        className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 group transition-colors"
                    >
                        <HugeiconsIcon
                            icon={ArrowLeft01Icon}
                            className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform"
                        />
                        Back
                    </button>
                    <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-romantic-pink to-romantic-rose flex items-center justify-center shadow-lg">
                            <HugeiconsIcon icon={UserEditIcon} className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                            Edit Profile
                        </h1>
                    </div>
                </div>

                {/* Profile Form */}
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-100/50 dark:border-gray-700/50 p-6 md:p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Avatar Section */}
                        <div className="flex flex-col items-center">
                            <div className="relative">
                                {avatarPreview ? (
                                    <img
                                        src={avatarPreview}
                                        alt="Profile"
                                        className="w-32 h-32 rounded-full object-cover border-4 border-primary-200 dark:border-primary-800"
                                    />
                                ) : (
                                    <div className="w-32 h-32 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center border-4 border-primary-200 dark:border-primary-800">
                                        <span className="text-4xl text-primary-600 dark:text-primary-400 font-semibold">
                                            {name[0]?.toUpperCase() || user.name[0]?.toUpperCase() || "U"}
                                        </span>
                                    </div>
                                )}
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute bottom-0 right-0 bg-gradient-to-br from-romantic-pink to-romantic-rose text-white rounded-full p-2.5 hover:shadow-lg hover:scale-110 transition-all shadow-md"
                                >
                                    <HugeiconsIcon icon={Camera01Icon} className="w-5 h-5" />
                                </button>
                                {avatarPreview && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-all shadow-md hover:scale-110"
                                    >
                                        <HugeiconsIcon icon={Cancel01Icon} className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleImageSelect}
                                className="hidden"
                            />
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                Click the camera icon to change your profile picture
                            </p>
                        </div>

                        {/* Name Input */}
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                            >
                                Name
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                                minLength={2}
                                maxLength={50}
                                className="w-full px-4 py-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-romantic-pink/50 focus:border-romantic-pink transition-all backdrop-blur-sm"
                                placeholder="Your name"
                                disabled={saving || uploading}
                            />
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                                <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
                            </div>
                        )}

                        {/* Success Message */}
                        {success && (
                            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                                <p className="text-sm text-green-800 dark:text-green-200">
                                    Profile updated successfully!
                                </p>
                            </div>
                        )}

                        {/* Submit Button */}
                        <div className="flex space-x-3 pt-4">
                            <button
                                type="button"
                                onClick={() => navigate("/home")}
                                className="flex-1 px-6 py-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-all backdrop-blur-sm font-medium"
                                disabled={saving || uploading}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving || uploading || !name.trim()}
                                className="flex-1 px-6 py-3.5 rounded-xl bg-gradient-to-r from-romantic-pink to-romantic-rose hover:from-romantic-rose hover:to-romantic-pink text-white font-semibold shadow-lg shadow-romantic-pink/25 hover:shadow-romantic-pink/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none active:scale-95"
                            >
                                {uploading ? "Uploading..." : saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
