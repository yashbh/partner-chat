import { useState } from "react";
import { useBucketListStore } from "@/store/bucketListStore";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircleIcon, Cancel01Icon } from "@hugeicons/core-free-icons";

interface AddBucketItemProps {
    onClose: () => void;
}

export default function AddBucketItem({ onClose }: AddBucketItemProps) {
    const { addItem } = useBucketListStore();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!title.trim()) {
            setError("Please enter a goal title");
            return;
        }

        setSaving(true);
        const { error: addError } = await addItem(title.trim(), description.trim() || undefined);

        if (addError) {
            setError(addError.message || "Failed to add goal");
            setSaving(false);
        } else {
            setTitle("");
            setDescription("");
            onClose();
        }
    };

    return (
        <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl p-4 border border-pink-100/50 dark:border-gray-700/50 shadow-lg animate-fade-in">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add New Goal</h3>
                <button
                    onClick={onClose}
                    className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                    <HugeiconsIcon icon={Cancel01Icon} className="w-5 h-5 text-gray-500" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <input
                        type="text"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="Goal title (e.g., Visit Paris together)"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-300 dark:focus:border-pink-500/50 transition-all"
                        disabled={saving}
                        autoFocus
                    />
                </div>

                <div>
                    <textarea
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        placeholder="Description (optional)"
                        rows={3}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-300 dark:focus:border-pink-500/50 transition-all resize-none"
                        disabled={saving}
                    />
                </div>

                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-3 py-2 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <div className="flex items-center space-x-2">
                    <button
                        type="submit"
                        disabled={saving || !title.trim()}
                        className="flex-1 px-4 py-2.5 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none active:scale-95 flex items-center justify-center space-x-2"
                    >
                        {saving ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        ) : (
                            <>
                                <HugeiconsIcon icon={CheckmarkCircleIcon} className="w-5 h-5" />
                                <span>Add Goal</span>
                            </>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="px-4 py-2.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}
