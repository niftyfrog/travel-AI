"use client";

import { useEffect, useState } from "react";
import { useItineraryStore } from "@/store/itineraryStore";
import { useRouter } from "next/navigation";
import { Train, Bus, Sofa, ArrowLeft, ArrowRight, CheckCircle2, Plane, Ship, Car, Footprints, RefreshCw } from "lucide-react";
import { TransportOption } from "@/types";

export default function TransportPage() {
    const router = useRouter();
    const { userInput, selectedTransport, setSelectedTransport } = useItineraryStore();

    const [options, setOptions] = useState<TransportOption[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchOptions = async () => {
            try {
                setIsLoading(true);
                const queryParams = new URLSearchParams({
                    origin: userInput.origin || '東京',
                    destination: userInput.destination || '福岡'
                });
                const res = await fetch(`/api/transport?${queryParams.toString()}`);
                const data = await res.json();
                setOptions(data);
                setIsLoading(false);
            } catch (error) {
                console.error("Failed to fetch transport options:", error);
                setIsLoading(false);
            }
        };

        fetchOptions();
    }, [userInput.origin, userInput.destination]);


    const handleSelect = (option: TransportOption) => {
        setSelectedTransport(option);
    };

    const handleNext = () => {
        if (selectedTransport) {
            router.push("/itinerary");
        }
    };

    const getIcon = (iconName: string) => {
        switch (iconName) {
            case "Train": return <Train className="w-6 h-6" />;
            case "Bus": return <Bus className="w-6 h-6" />;
            case "Plane": return <Plane className="w-6 h-6" />;
            case "Ship": return <Ship className="w-6 h-6" />;
            case "Sofa": return <Sofa className="w-6 h-6" />;
            default: return <Train className="w-6 h-6" />;
        }
    };

    const getSegmentIcon = (mode: string) => {
        switch (mode) {
            case "flight": return <Plane className="w-3 h-3" />;
            case "train": return <Train className="w-3 h-3" />;
            case "bus": return <Bus className="w-3 h-3" />;
            case "ferry": return <Ship className="w-3 h-3" />;
            case "car": return <Car className="w-3 h-3" />;
            case "walk": return <Footprints className="w-3 h-3" />;
            default: return <Train className="w-3 h-3" />;
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
            <main className="w-full max-w-xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col h-[90vh] sm:h-auto sm:max-h-[90vh]">

                <header className="bg-white px-6 py-4 border-b flex justify-between items-center z-10 sticky top-0">
                    <button
                        onClick={() => router.back()}
                        className="p-2 -ml-2 text-gray-400 hover:text-gray-800 transition-colors rounded-full hover:bg-gray-100"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h1 className="font-bold text-gray-800 text-lg">交通手段の選択</h1>
                    <div className="w-9" /> {/* Spacer */}
                </header>

                <div className="p-4 sm:p-6 flex-1 overflow-y-auto">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-2">
                            {userInput.origin || "出発地"} から {userInput.destination || "目的地"} への行き方
                        </h2>
                        <p className="text-gray-500 text-sm">
                            旅行のスタイルに合わせて、最適な交通手段を選びましょう。
                        </p>
                    </div>

                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 text-blue-500">
                            <RefreshCw className="w-8 h-8 animate-spin mb-4" />
                            <p className="text-gray-500 text-sm">最適ルートを検索中...</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {options.map((option) => {
                                const isSelected = selectedTransport?.id === option.id;

                                return (
                                    <div
                                        key={option.id}
                                        onClick={() => handleSelect(option)}
                                        className={`
                                            relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200
                                            ${isSelected
                                                ? 'border-blue-500 bg-blue-50 shadow-md transform scale-[1.02]'
                                                : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                                            }
                                        `}
                                    >
                                        {isSelected && (
                                            <div className="absolute top-4 right-4 text-blue-500">
                                                <CheckCircle2 className="w-6 h-6" />
                                            </div>
                                        )}

                                        <div className="flex gap-4 items-start">
                                            <div className={`p-3 rounded-lg flex-shrink-0 ${isSelected ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                                                {getIcon(option.icon)}
                                            </div>

                                            <div className="w-full pr-6">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className="font-bold text-gray-900">{option.title}</h3>
                                                    {option.type === "fast" && (
                                                        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">最速</span>
                                                    )}
                                                    {option.type === "cheap" && (
                                                        <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full font-medium">最安</span>
                                                    )}
                                                </div>

                                                <p className="text-xs text-gray-500 mb-3">{option.description}</p>

                                                <div className="flex flex-wrap gap-2 mb-3">
                                                    <div className="bg-white border border-gray-200 rounded-md px-2 py-1 flex flex-col items-center w-24">
                                                        <span className="text-[10px] text-gray-400 font-medium">目安時間</span>
                                                        <span className="text-sm font-bold text-gray-700">{option.estimatedTime}</span>
                                                    </div>
                                                    <div className="bg-white border border-gray-200 rounded-md px-2 py-1 flex flex-col items-center w-24">
                                                        <span className="text-[10px] text-gray-400 font-medium">概算費用</span>
                                                        <span className="text-sm font-bold text-gray-700">¥{option.estimatedCost.toLocaleString()}</span>
                                                    </div>
                                                </div>

                                                {/* Segments Display (Breakdown) */}
                                                {option.segments && option.segments.length > 0 && (
                                                    <div className="mt-3 bg-white/50 rounded-lg p-3 border border-gray-100 text-xs">
                                                        <div className="font-medium text-gray-600 mb-2">移動の内訳</div>
                                                        <div className="space-y-1.5 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
                                                            {option.segments.map((seg, i) => (
                                                                <div key={i} className="flex items-center relative z-10">
                                                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mr-3 shadow-sm ${isSelected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                                                                        {getSegmentIcon(seg.mode)}
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="text-gray-800 font-medium group-hover:text-blue-600 truncate">{seg.name}</div>
                                                                    </div>
                                                                    <div className="text-gray-400 whitespace-nowrap text-right pl-2">
                                                                        {Math.floor(seg.durationMinutes / 60) > 0 ? `${Math.floor(seg.durationMinutes / 60)}h` : ''}{seg.durationMinutes % 60 > 0 ? `${seg.durationMinutes % 60}m` : ''} • ¥{seg.cost.toLocaleString()}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="p-4 border-t bg-gray-50 z-10">
                    <button
                        onClick={handleNext}
                        disabled={!selectedTransport}
                        className={`
                            w-full font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg
                            ${selectedTransport
                                ? 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-xl active:scale-95'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                            }
                        `}
                    >
                        タイムラインを生成する
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </div>

            </main>
        </div>
    );
}
