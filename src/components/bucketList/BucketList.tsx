import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBucketListStore } from "@/store/bucketListStore";
import { usePartnerStore } from "@/store/partnerStore";
import BucketListItem from "./BucketListItem";
import AddBucketItem from "./AddBucketItem";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckListIcon, Add01Icon, ArrowLeft01Icon } from "@hugeicons/core-free-icons";

export default function BucketList() {
    const navigate = useNavigate();
    const { items, loading, loadBucketList, subscribeToBucketList, cleanup } = useBucketListStore();
    const { partner } = usePartnerStore();
    const [showAddForm, setShowAddForm] = useState(false);

    useEffect(() => {
        loadBucketList().then(() => {
            subscribeToBucketList();
        });

        return () => {
            cleanup();
        };
    }, [loadBucketList, subscribeToBucketList, cleanup]);

    const completedCount = items.filter(item => item.completed).length;
    const totalCount = items.length;
    const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    if (!partner) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-gray-500 dark:text-gray-400">
                    Connect with a partner to create bucket lists together
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-pink-50/20 to-purple-50/30 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 pb-24">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="mb-6 pt-4">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={() => navigate("/home")}
                                className="p-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-pink-100 dark:hover:bg-gray-700 hover:text-pink-600 dark:hover:text-pink-400 transition-colors active:scale-95"
                                title="Back to Home"
                            >
                                <HugeiconsIcon icon={ArrowLeft01Icon} className="w-5 h-5" />
                            </button>
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center shadow-lg">
                                <HugeiconsIcon icon={CheckListIcon} className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Our Bucket List</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Goals to achieve together</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowAddForm(!showAddForm)}
                            className="w-10 h-10 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center"
                        >
                            <HugeiconsIcon icon={Add01Icon} className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Progress Bar */}
                    {totalCount > 0 && (
                        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-4 border border-pink-100/50 dark:border-gray-700/50 shadow-sm">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Progress</span>
                                <span className="text-sm font-bold text-pink-600 dark:text-pink-400">
                                    {completedCount} / {totalCount} completed
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-500 rounded-full"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                                {progress}% complete
                            </p>
                        </div>
                    )}
                </div>

                {/* Add Form */}
                {showAddForm && (
                    <div className="mb-4 animate-fade-in">
                        <AddBucketItem onClose={() => setShowAddForm(false)} />
                    </div>
                )}

                {/* Bucket List Items */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mb-4"></div>
                        <p className="text-gray-500 dark:text-gray-400">Loading bucket list...</p>
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-pink-100/50 dark:border-gray-700/50">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-100 to-purple-100 dark:from-pink-900/30 dark:to-purple-900/30 flex items-center justify-center mb-4">
                            <HugeiconsIcon
                                icon={CheckListIcon}
                                className="w-10 h-10 text-pink-500 dark:text-pink-400"
                            />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No goals yet</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-4">
                            Start creating your bucket list together!
                        </p>
                        <button
                            onClick={() => setShowAddForm(true)}
                            className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-xl font-semibold shadow-md hover:shadow-lg transition-all active:scale-95"
                        >
                            Add First Goal
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {items.map(item => (
                            <BucketListItem key={item.id} item={item} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
