"use client";

import { X, MapPin, Phone, ExternalLink, Clock, Tag, RefreshCw, UtensilsCrossed, Star } from "lucide-react";
import { TimelineEvent, Spot } from "@/types";
import { useEffect, useState } from "react";

interface SpotDetailModalProps {
    event: TimelineEvent;
    isOpen: boolean;
    onClose: () => void;
    onSwap: (event: TimelineEvent, replacement: Spot) => void;
    destination: string;
}

// ホットペッパーのジャンルコード
const GENRE_TABS = [
    { code: '', label: '全て' },
    { code: 'G006', label: 'イタリアン' },
    { code: 'G004', label: '和食' },
    { code: 'G007', label: '中華' },
    { code: 'G009', label: '韓国料理' },
    { code: 'G014', label: 'カフェ' },
    { code: 'G008', label: '焼肉' },
    { code: 'G017', label: 'ラーメン' },
    { code: 'G002', label: 'バル' },
];

export function SpotDetailModal({ event, isOpen, onClose, onSwap, destination }: SpotDetailModalProps) {
    const [alternatives, setAlternatives] = useState<Spot[]>([]);
    const [loadingAlts, setLoadingAlts] = useState(false);
    const [selectedGenre, setSelectedGenre] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchAlternatives('');
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen, event.timelineId]);

    const fetchAlternatives = async (genreCode: string) => {
        setLoadingAlts(true);
        setSelectedGenre(genreCode);
        try {
            // ジャンル名（例：ジンギスカン、イタリアン）を検索キーワードに追加して似た店を探す
            const genreHint = genreCode ? '' : (event.genre || event.subGenre || '');
            const keyword = `${destination} ${genreHint}`.trim();
            let url = `/api/spots?keyword=${encodeURIComponent(keyword)}&type=${event.type}`;
            if (genreCode) {
                url += `&genreCode=${genreCode}`;
            }
            const res = await fetch(url);
            const json = await res.json();
            const spots: Spot[] = Array.isArray(json) ? json : [];
            setAlternatives(spots.filter(s => s.name !== event.name).slice(0, 5));
        } catch {
            setAlternatives([]);
        } finally {
            setLoadingAlts(false);
        }
    };

    const getTypeName = (type: string) => {
        switch (type) {
            case "sight": return "観光スポット";
            case "cafe": return "カフェ";
            case "lunch": return "ランチ";
            case "dinner": return "ディナー";
            case "event": return "体験・イベント";
            default: return "スポット";
        }
    };

    // 飲食店系タイプかどうか（ジャンルタブを表示するか）
    const isFood = ['lunch', 'dinner', 'cafe'].includes(event.type);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-2xl animate-in slide-in-from-bottom duration-300">
                {/* Hero Image */}
                {event.imageUrl ? (
                    <div className="relative h-52 w-full">
                        <img
                            src={event.imageUrl}
                            alt={event.name}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full font-medium">
                                    {event.genre || getTypeName(event.type)}
                                </span>
                                {event.subGenre && (
                                    <span className="text-xs bg-white/15 backdrop-blur-sm text-white/90 px-2 py-1 rounded-full">
                                        {event.subGenre}
                                    </span>
                                )}
                            </div>
                            <h2 className="text-xl font-bold text-white leading-tight drop-shadow-lg">
                                {event.name}
                            </h2>
                        </div>
                    </div>
                ) : (
                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 h-36 flex items-end p-4">
                        <div>
                            <span className="text-xs bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full font-medium">
                                {event.genre || getTypeName(event.type)}
                            </span>
                            <h2 className="text-xl font-bold text-white mt-2 leading-tight">
                                {event.name}
                            </h2>
                        </div>
                    </div>
                )}

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 bg-black/30 backdrop-blur-sm text-white rounded-full p-2 hover:bg-black/50 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Content */}
                <div className="p-5">
                    {/* Quick Info Badges */}
                    <div className="flex flex-wrap gap-2 mb-4">
                        <div className="flex items-center gap-1.5 text-sm bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full font-medium">
                            <Clock className="w-4 h-4" />
                            約{event.duration}分
                        </div>
                        <div className="flex items-center gap-1.5 text-sm bg-green-50 text-green-700 px-3 py-1.5 rounded-full font-medium">
                            ¥{event.budget.toLocaleString()}
                        </div>
                    </div>

                    {/* Catch Copy / Signature Dish Highlight */}
                    {event.catchCopy && (
                        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-1.5">
                                <Star className="w-4 h-4 text-amber-500" />
                                <span className="text-xs font-bold text-amber-700">おすすめポイント</span>
                            </div>
                            <p className="text-sm text-amber-900 leading-relaxed">
                                {event.catchCopy}
                            </p>
                        </div>
                    )}

                    {/* Description / Access */}
                    {event.description && (
                        <div className="mb-4">
                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">アクセス</h3>
                            <p className="text-sm text-gray-600 leading-relaxed">{event.description}</p>
                        </div>
                    )}

                    {/* Details */}
                    <div className="space-y-3 mb-5">
                        {event.address && (
                            <div className="flex items-start gap-3 text-sm">
                                <MapPin className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                <span className="text-gray-700">{event.address}</span>
                            </div>
                        )}
                        {event.phone && (
                            <a href={`tel:${event.phone}`} className="flex items-center gap-3 text-sm text-blue-600 hover:underline">
                                <Phone className="w-4 h-4 flex-shrink-0" />
                                {event.phone}
                            </a>
                        )}
                        {event.url && (
                            <a href={event.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-blue-600 hover:underline">
                                <ExternalLink className="w-4 h-4 flex-shrink-0" />
                                詳細ページを見る
                            </a>
                        )}
                    </div>

                    {/* === Alternatives Section === */}
                    <div className="border-t border-gray-100 pt-4">
                        <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                            <UtensilsCrossed className="w-4 h-4 text-blue-500" />
                            {isFood ? '他のお店を探す' : '似ているスポット'}
                        </h3>

                        {/* Genre Filter Tabs */}
                        {isFood && (
                            <div className="flex gap-1.5 overflow-x-auto pb-3 mb-3 -mx-1 px-1 no-scrollbar">
                                {GENRE_TABS.map(g => (
                                    <button
                                        key={g.code}
                                        onClick={() => fetchAlternatives(g.code)}
                                        className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${selectedGenre === g.code
                                            ? 'bg-blue-600 text-white shadow-sm'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                    >
                                        {g.label}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Alternatives List */}
                        {loadingAlts ? (
                            <div className="flex items-center justify-center py-8 text-sm text-gray-400">
                                <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                                候補を探しています...
                            </div>
                        ) : alternatives.length > 0 ? (
                            <div className="space-y-3">
                                {alternatives.map(alt => (
                                    <div
                                        key={alt.id}
                                        className="flex gap-3 p-3 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all cursor-pointer group"
                                        onClick={() => onSwap(event, alt)}
                                    >
                                        {alt.imageUrl ? (
                                            <img
                                                src={alt.imageUrl}
                                                alt={alt.name}
                                                className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                                            />
                                        ) : (
                                            <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center flex-shrink-0">
                                                <UtensilsCrossed className="w-6 h-6 text-gray-300" />
                                            </div>
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-bold text-gray-900 leading-tight group-hover:text-blue-700 transition-colors line-clamp-1">
                                                {alt.name}
                                            </h4>
                                            {alt.genre && (
                                                <span className="text-[10px] text-gray-500">
                                                    {alt.genre}{alt.subGenre ? ` / ${alt.subGenre}` : ''}
                                                </span>
                                            )}

                                            {/* Catch Copy / Recommendation */}
                                            {alt.catchCopy && (
                                                <p className="text-xs text-amber-700 bg-amber-50 rounded px-1.5 py-0.5 mt-1 line-clamp-2 leading-relaxed">
                                                    ✨ {alt.catchCopy}
                                                </p>
                                            )}

                                            <div className="flex items-center gap-2 mt-1.5">
                                                <span className="text-xs text-gray-500">¥{alt.budget.toLocaleString()}</span>
                                                <span className="text-[10px] text-blue-500 font-medium group-hover:text-blue-700 ml-auto">
                                                    この店に変更 →
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400 text-center py-6">
                                このジャンルの候補が見つかりませんでした
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
