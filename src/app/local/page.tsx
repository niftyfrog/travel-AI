"use client";

import { useItineraryStore } from "@/store/itineraryStore";
import { useRouter } from "next/navigation";
import { ArrowLeft, Navigation, Map as MapIcon, Compass, Coffee, CheckCircle, Clock } from "lucide-react";

export default function LocalModePage() {
    const router = useRouter();
    const { timeline } = useItineraryStore();

    // Since we no longer use strict startTimes, we simply take the first two uncompleted items.
    const currentEvent = timeline[0] || null;
    const nextEvent = timeline.length > 1 ? timeline[1] : null;

    const getSlotLabel = (slot?: string) => {
        switch (slot) {
            case "morning": return "午前";
            case "lunch": return "ランチ";
            case "afternoon": return "午後";
            case "dinner": return "ディナー";
            default: return "予定";
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center">
            <div className="w-full max-w-md bg-slate-800 shadow-2xl min-h-screen flex flex-col text-slate-100 relative">

                <header className="px-6 py-4 flex justify-between items-center z-10 sticky top-0 bg-slate-800/80 backdrop-blur-md pb-6 border-b border-slate-700">
                    <button
                        onClick={() => router.back()}
                        className="p-2 -ml-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-slate-700"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>

                    <div className="flex items-center gap-2 bg-slate-900 px-4 py-1.5 rounded-full border border-slate-700 shadow-inner">
                        <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="font-bold tracking-wider text-sm">LIVE</span>
                    </div>

                    <button className="p-2 -mr-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-slate-700">
                        <MapIcon className="w-6 h-6" />
                    </button>
                </header>

                <main className="flex-1 p-6 flex flex-col pb-24">

                    {currentEvent && (
                        <div className="mb-8 animate-in slide-in-from-bottom-4 duration-500">
                            <h2 className="text-sm font-bold text-slate-400 mb-3 flex items-center gap-2 uppercase tracking-wide">
                                <Navigation className="w-4 h-4 text-blue-400" />
                                現在のアクティビティ
                            </h2>

                            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl p-6 shadow-xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                                    <Compass className="w-32 h-32" />
                                </div>

                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="bg-white/20 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full font-medium">
                                            {getSlotLabel(currentEvent.timeSlot)} • 約{currentEvent.duration}分
                                        </span>
                                        <button className="text-white/80 hover:text-white">
                                            <CheckCircle className="w-6 h-6" />
                                        </button>
                                    </div>

                                    <h1 className="text-3xl font-extrabold mb-2 leading-tight">{currentEvent.name}</h1>
                                    <p className="text-blue-100 text-sm mb-6 line-clamp-2">
                                        {currentEvent.description}
                                    </p>

                                    <div className="flex gap-3">
                                        <button className="flex-1 bg-white text-blue-600 font-bold py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-lg active:scale-95">
                                            経路案内
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {nextEvent && (
                        <div className="mb-8">
                            <h2 className="text-sm font-bold text-slate-400 mb-3 flex items-center gap-2 uppercase tracking-wide">
                                <Clock className="w-4 h-4 text-orange-400" />
                                次の予定
                            </h2>
                            <div className="bg-slate-700/50 rounded-2xl p-4 border border-slate-600/50 flex items-center gap-4">
                                <div className="bg-slate-800 text-slate-300 rounded-lg p-3 text-center border border-slate-600 min-w-[70px]">
                                    <div className="text-[10px] font-medium text-slate-500 mb-0.5">時間帯</div>
                                    <div className="font-bold text-sm">{getSlotLabel(nextEvent.timeSlot)}</div>
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-lg">{nextEvent.name}</h3>
                                    <p className="text-sm text-slate-400">所要時間: 約{nextEvent.duration}分</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="mt-auto">
                        <h2 className="text-sm font-bold text-slate-400 mb-3 uppercase tracking-wide">
                            おすすめのアクション
                        </h2>
                        <div className="grid grid-cols-2 gap-3">
                            <button className="bg-slate-700/40 hover:bg-slate-700 rounded-2xl p-4 border border-slate-600/50 text-left transition-colors group">
                                <div className="bg-yellow-500/20 text-yellow-400 w-10 h-10 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                    <Coffee className="w-5 h-5" />
                                </div>
                                <div className="font-bold text-sm text-white">近くで休憩</div>
                                <div className="text-xs text-slate-400 mt-1">カフェを探す</div>
                            </button>
                            <button className="bg-slate-700/40 hover:bg-slate-700 rounded-2xl p-4 border border-slate-600/50 text-left transition-colors group">
                                <div className="bg-purple-500/20 text-purple-400 w-10 h-10 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                    <MapIcon className="w-5 h-5" />
                                </div>
                                <div className="font-bold text-sm text-white">周辺散策</div>
                                <div className="text-xs text-slate-400 mt-1">スポットを探す</div>
                            </button>
                        </div>
                    </div>

                </main>
            </div>
        </div>
    );
}
