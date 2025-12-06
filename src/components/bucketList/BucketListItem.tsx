import { useState } from "react";
import { useBucketListStore } from "@/store/bucketListStore";
import { useAuthStore } from "@/store/authStore";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircleIcon, Cancel01Icon } from "@hugeicons/core-free-icons";

interface BucketListItemProps {
    item: {
        id: string;
        title: string;
        description?: string;
        completed: boolean;
        completedBy?: string;
        createdBy: string;
        completedAt?: string;
    };
}

export default function BucketListItem({ item }: BucketListItemProps) {
    const { toggleComplete, deleteItem } = useBucketListStore();
    const { user } = useAuthStore();
    const [isToggling, setIsToggling] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleToggle = async () => {
        setIsToggling(true);
        await toggleComplete(item.id);
        setIsToggling(false);
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this goal?")) return;

        setIsDeleting(true);
        await deleteItem(item.id);
        setIsDeleting(false);
    };

    const isCreator = user?.id === item.createdBy;
    const isCompletedByMe = item.completedBy === user?.id;

    return (
        <div
            className={`
                bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-4 border transition-all duration-200
                ${
                    item.completed
                        ? "border-green-200 dark:border-green-800/50 bg-green-50/30 dark:bg-green-900/10"
                        : "border-pink-100/50 dark:border-gray-700/50 hover:border-pink-200 dark:hover:border-pink-700/50"
                }
                ${isDeleting ? "opacity-50" : ""}
            `}
        >
            <div className="flex items-start space-x-3">
                {/* Checkbox */}
                <button
                    onClick={handleToggle}
                    disabled={isToggling}
                    className={`
                        flex-shrink-0 w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all duration-200 shadow-sm
                        ${
                            item.completed
                                ? "bg-gradient-to-br from-green-400 to-emerald-400 border-green-400 text-white shadow-green-200/50"
                                : "border-gray-300 dark:border-gray-600 hover:border-pink-400 dark:hover:border-pink-500 bg-white dark:bg-gray-700"
                        }
                        ${isToggling ? "opacity-50 cursor-wait" : "cursor-pointer hover:scale-110 active:scale-95"}
                    `}
                    title={item.completed ? "Mark as incomplete" : "Mark as complete"}
                >
                    {item.completed && !isToggling && <HugeiconsIcon icon={CheckmarkCircleIcon} className="w-5 h-5" />}
                    {!item.completed && !isToggling && (
                        <div className="w-3 h-3 rounded border-2 border-gray-400 dark:border-gray-500" />
                    )}
                    {isToggling && (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
                    )}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <h3
                        className={`
                            font-semibold mb-1 transition-all cursor-pointer
                            ${
                                item.completed
                                    ? "text-gray-500 dark:text-gray-400 line-through decoration-2 decoration-gray-400"
                                    : "text-gray-900 dark:text-white hover:text-pink-600 dark:hover:text-pink-400"
                            }
                        `}
                        onClick={handleToggle}
                        title={item.completed ? "Click to mark as incomplete" : "Click to mark as complete"}
                    >
                        {item.title}
                    </h3>
                    {item.description && (
                        <p
                            className={`
                                text-sm mb-2 transition-all cursor-pointer
                                ${
                                    item.completed
                                        ? "text-gray-400 dark:text-gray-500 line-through decoration-2 decoration-gray-400"
                                        : "text-gray-600 dark:text-gray-400"
                                }
                            `}
                            onClick={handleToggle}
                        >
                            {item.description}
                        </p>
                    )}
                    {item.completed && item.completedAt && (
                        <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                            ✓ Completed {isCompletedByMe ? "by you" : "by your partner"} •{" "}
                            {new Date(item.completedAt).toLocaleDateString()}
                        </p>
                    )}
                </div>

                {/* Delete Button (only for creator) */}
                {isCreator && (
                    <button
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="flex-shrink-0 p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                        title="Delete goal"
                    >
                        <HugeiconsIcon icon={Cancel01Icon} className="w-4 h-4" />
                    </button>
                )}
            </div>
        </div>
    );
}
