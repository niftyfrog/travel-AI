"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";

import { useItineraryStore } from "@/store/itineraryStore";
import { groupTimelineBySlot } from "@/utils/itineraryUtils";
import { SortableItem } from "@/components/SortableItem";
import { SpotDetailModal } from "@/components/SpotDetailModal";
import { ArrowLeft, RefreshCw, PlusCircle, Navigation2, Share2, Wallet } from "lucide-react";
import { Spot, TimelineEvent } from "@/types";

export default function ItineraryPage() {
    const router = useRouter();
    const {
        userInput,
        timeline,
        setTimeline,
        reorderEvents,
        removeEvent,
        addEvent,
        isLoading,
        generateItineraryAsync
    } = useItineraryStore();

    const [showSuggestionsModal, setShowSuggestionsModal] = useState(false);
    const [insertIndex, setInsertIndex] = useState(-1);
    const [suggestions, setSuggestions] = useState<Spot[]>([]);
    const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
    const [detailEvent, setDetailEvent] = useState<TimelineEvent | null>(null);
    const [showCopied, setShowCopied] = useState(false);

    // 予算サマリー
    const budgetSummary = useMemo(() => {
        const total = timeline.reduce((sum, e) => sum + (e.budget || 0), 0);
        const spotCount = timeline.length;
        const withPhotos = timeline.filter(e => e.imageUrl).length;
        return { total, spotCount, withPhotos };
    }, [timeline]);

    // Initialize timeline if empty
    useEffect(() => {
        if (timeline.length === 0 && !isLoading) {
            generateItineraryAsync();
        }
    }, [timeline.length, isLoading, generateItineraryAsync]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            reorderEvents(active.id as string, over.id as string);
        }
    };

    const handleRegenerate = () => {
        generateItineraryAsync();
    };

    const groupedSlots = groupTimelineBySlot(timeline);

    const openSuggestions = async (slotId: string) => {
        // Find the index of the very last item in this slot to insert after
        const slotEvents = timeline.filter(t => t.timeSlot === slotId);
        if (slotEvents.length === 0) {
            setInsertIndex(timeline.length); // fallback
        } else {
            const lastEventId = slotEvents[slotEvents.length - 1].timelineId;
            const indexAfter = timeline.findIndex(t => t.timelineId === lastEventId);
            setInsertIndex(indexAfter + 1);
        }

        setIsFetchingSuggestions(true);
        setShowSuggestionsModal(true);

        try {
            // Fetch events using keywords
            const res = await fetch(`/api/spots?keyword=${encodeURIComponent(userInput.destination)}&type=event`);
            const json = await res.json();
            const spots: Spot[] = Array.isArray(json) ? json : [];

            const currentIds = timeline.map(t => t.name);
            const availableSpots = spots.filter(s => !currentIds.includes(s.name));

            setSuggestions(availableSpots.slice(0, 3));
        } catch (error) {
            console.error("Failed to load suggestions:", error);
            setSuggestions([]);
        } finally {
            setIsFetchingSuggestions(false);
        }
    };

    const handleAddSpot = (spot: Spot) => {
        const slotOfInsertion = timeline[insertIndex - 1]?.timeSlot || "afternoon";
        addEvent({
            ...spot,
            timeSlot: slotOfInsertion,
        }, insertIndex);
        setShowSuggestionsModal(false);
    };

    // 「別の候補」ボタン: 同じタイプのスポットを再検索して差し替え
    const handleSwap = async (event: TimelineEvent) => {
        const typeToSearch = event.type;
        const dest = userInput.destination;

        try {
            const res = await fetch(`/api/spots?keyword=${encodeURIComponent(dest)}&type=${typeToSearch}`);
            const json = await res.json();
            const spots: Spot[] = Array.isArray(json) ? json : [];

            // 現在のタイムラインにないものを探す
            const currentNames = timeline.map(t => t.name);
            const alternatives = spots.filter(s => !currentNames.includes(s.name));

            if (alternatives.length > 0) {
                // ランダムに1つ選んで差し替え
                const replacement = alternatives[Math.floor(Math.random() * Math.min(alternatives.length, 3))];
                const newTimeline = timeline.map(t => {
                    if (t.timelineId === event.timelineId) {
                        return {
                            ...replacement,
                            timelineId: event.timelineId,
                            timeSlot: event.timeSlot,
                        };
                    }
                    return t;
                });
                setTimeline(newTimeline);
            }
        } catch (error) {
            console.error('Failed to swap:', error);
        }
    };

    // 詳細モーダルから「別の候補」で差し替え
    const handleDetailSwap = (event: TimelineEvent, replacement: Spot) => {
        const newTimeline = timeline.map(t => {
            if (t.timelineId === event.timelineId) {
                return {
                    ...replacement,
                    timelineId: event.timelineId,
                    timeSlot: event.timeSlot,
                };
            }
            return t;
        });
        setTimeline(newTimeline);
        setDetailEvent(null);
    };

    // しおりをテキストとしてコピー
    const handleShare = async () => {
        const slotLabels: Record<string, string> = {
            morning: '🌅 午前', lunch: '🍽️ ランチ',
            afternoon: '☀️ 午後', dinner: '🌙 ディナー'
        };
        const lines = [
            `✈️ ${userInput.destination}の旅しおり`,
            `📅 ${userInput.startDate || '日程未定'}`,
            `💰 推定予算: ¥${budgetSummary.total.toLocaleString()}`,
            '',
        ];
        for (const slot of groupedSlots) {
            lines.push(`${slotLabels[slot.id] || slot.label}`);
            for (const event of slot.events) {
                lines.push(`  📍 ${event.name} (${event.duration}分 / ¥${event.budget.toLocaleString()})`);
                if (event.catchCopy) lines.push(`    ✨ ${event.catchCopy}`);
            }
            lines.push('');
        }
        lines.push('🗺️ Travel AI で作成');
        const text = lines.join('\n');

        try {
            await navigator.clipboard.writeText(text);
            setShowCopied(true);
            setTimeout(() => setShowCopied(false), 2000);
        } catch {
            // Fallback
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            setShowCopied(true);
            setTimeout(() => setShowCopied(false), 2000);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col items-center">
            <div className="w-full max-w-2xl bg-white shadow-xl min-h-screen flex flex-col relative pb-32">

                <header className="bg-white px-4 sm:px-6 py-4 border-b flex justify-between items-center z-10 sticky top-0 shadow-sm">
                    <button
                        onClick={() => router.back()}
                        className="p-2 -ml-2 text-gray-400 hover:text-gray-800 transition-colors rounded-full hover:bg-gray-100"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>

                    <div className="text-center">
                        <h1 className="font-bold text-gray-800 text-lg">あなたのしおり</h1>
                        <p className="text-xs text-gray-500">{userInput.startDate} • {userInput.destination}</p>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={handleShare}
                            className="p-2 rounded-full text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors relative"
                            title="しおりをコピー"
                        >
                            <Share2 className="w-5 h-5" />
                            {showCopied && (
                                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] bg-gray-800 text-white px-2 py-1 rounded whitespace-nowrap">
                                    コピーしました！
                                </span>
                            )}
                        </button>
                        <button
                            onClick={handleRegenerate}
                            disabled={isLoading}
                            className={`p-2 rounded-full transition-colors ${isLoading ? 'text-gray-300' : 'text-blue-500 hover:bg-blue-50'}`}
                            title="再生成"
                        >
                            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </header>

                {/* Budget Summary */}
                {!isLoading && timeline.length > 0 && (
                    <div className="px-4 sm:px-6 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-b flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1.5">
                                <Wallet className="w-4 h-4 text-blue-600" />
                                <span className="text-sm font-bold text-blue-900">¥{budgetSummary.total.toLocaleString()}</span>
                                <span className="text-[10px] text-blue-600">推定総額</span>
                            </div>
                            <div className="text-[10px] text-gray-500">
                                {budgetSummary.spotCount}スポット
                            </div>
                        </div>
                    </div>
                )}

                <main className="flex-1 p-4 sm:p-6 pb-28 sm:pb-32 overflow-x-hidden">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-24 text-blue-500 animate-in fade-in duration-500">
                            <RefreshCw className="w-12 h-12 animate-spin mb-6" />
                            <h2 className="text-xl font-bold text-gray-800 mb-2">最適なプランを作成中...</h2>
                            <p className="text-gray-500 text-sm">最新のスポット情報を取得しています（数秒かかります）</p>
                        </div>
                    ) : (
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                        >
                            <SortableContext
                                items={timeline.map(e => e.timelineId)}
                                strategy={verticalListSortingStrategy}
                            >
                                <div className="space-y-8">
                                    {groupedSlots.map(slot => (
                                        <div key={slot.id} className="relative">
                                            {/* Time Slot Header */}
                                            <div className="flex items-center gap-3 mb-4">
                                                <div className="bg-blue-100 text-blue-800 font-bold px-3 py-1 rounded-lg text-sm">
                                                    {slot.label}
                                                </div>
                                                <div className="h-px bg-gray-200 flex-1"></div>
                                            </div>

                                            {/* Events in this Slot */}
                                            <div className="pl-2">
                                                {slot.events.length > 0 ? (
                                                    slot.events.map(event => (
                                                        <SortableItem key={event.timelineId} event={event} onRemove={removeEvent} onSwap={handleSwap} onTap={setDetailEvent} />
                                                    ))
                                                ) : (
                                                    <div className="text-center py-4 text-sm text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200 mb-4">
                                                        予定がありません
                                                    </div>
                                                )}

                                                {/* Add Event Button for this Slot */}
                                                <div className="flex justify-center mt-2 mb-6">
                                                    <button
                                                        onClick={() => openSuggestions(slot.id)}
                                                        className="bg-amber-50 border-2 border-amber-200 text-amber-700 text-xs px-5 py-2 rounded-full font-bold flex items-center gap-1.5 hover:bg-amber-100 transition-colors shadow-sm"
                                                    >
                                                        <PlusCircle className="w-4 h-4" />
                                                        {slot.label}の空いている時間に探す
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {timeline.length === 0 && (
                                        <div className="text-center py-12 text-gray-400">
                                            イベントがありません。再生成ボタンをお試しください。
                                        </div>
                                    )}
                                </div>
                            </SortableContext>
                        </DndContext>
                    )}
                </main>

                <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl border-t bg-white/95 backdrop-blur-sm p-4 z-20">
                    <button
                        onClick={() => router.push('/local')}
                        className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95"
                    >
                        <Navigation2 className="w-5 h-5" />
                        現地モード（ナビ）を開始
                    </button>
                </div>

                {/* Suggestions Modal */}
                {showSuggestionsModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-xs">期間限定</span>
                                地域のおすすめイベント
                            </h3>

                            {isFetchingSuggestions ? (
                                <div className="flex flex-col items-center justify-center py-8">
                                    <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mb-2" />
                                    <p className="text-xs text-gray-500">周辺で開催中のイベントを検索しています...</p>
                                </div>
                            ) : (
                                <div className="space-y-3 mb-6 max-h-[60vh] overflow-y-auto pr-1">
                                    {suggestions.length > 0 ? suggestions.map(spot => (
                                        <button
                                            key={spot.id}
                                            onClick={() => handleAddSpot(spot)}
                                            className="w-full text-left p-3 border border-amber-100 rounded-xl hover:border-amber-400 hover:bg-amber-50 transition-all flex flex-col gap-2 group relative overflow-hidden"
                                        >
                                            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-amber-100 to-transparent opacity-50 pointer-events-none rounded-tr-xl"></div>

                                            <div className="flex justify-between items-start">
                                                <div className="font-bold text-gray-800 max-w-[220px] leading-tight">
                                                    {spot.name}
                                                </div>
                                                <PlusCircle className="w-5 h-5 text-amber-300 group-hover:text-amber-600 flex-shrink-0" />
                                            </div>

                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {spot.tags?.map(tag => (
                                                    <span key={tag} className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-sm">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>

                                            <div className="text-xs text-gray-600 line-clamp-2 mt-1">
                                                {spot.description}
                                            </div>

                                            <div className="text-xs text-gray-400 font-medium mt-1">
                                                所要時間: {spot.duration}分 • {spot.budget > 0 ? `予算目安 ¥${spot.budget}` : '入場無料'}
                                            </div>
                                        </button>
                                    )) : (
                                        <div className="text-center text-sm text-gray-400 py-4">
                                            開催中のイベントが見つかりませんでした。
                                        </div>
                                    )}
                                </div>
                            )}

                            <button
                                onClick={() => setShowSuggestionsModal(false)}
                                className="w-full py-2.5 text-gray-500 font-medium hover:bg-gray-100 rounded-lg transition-colors border"
                            >
                                キャンセル
                            </button>
                        </div>
                    </div>
                )}

                {/* Spot Detail Modal */}
                {detailEvent && (
                    <SpotDetailModal
                        event={detailEvent}
                        isOpen={!!detailEvent}
                        onClose={() => setDetailEvent(null)}
                        onSwap={handleDetailSwap}
                        destination={userInput.destination}
                    />
                )}

            </div>
        </div>
    );
}
