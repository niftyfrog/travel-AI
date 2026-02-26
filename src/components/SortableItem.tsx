"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Clock, Trash2, Tag, RefreshCw } from "lucide-react";
import { TimelineEvent } from "@/types";

interface SortableItemProps {
    event: TimelineEvent;
    onRemove: (id: string) => void;
    onSwap?: (event: TimelineEvent) => void;
    onTap?: (event: TimelineEvent) => void;
}

export function SortableItem({ event, onRemove, onSwap, onTap }: SortableItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: event.timelineId });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.8 : 1,
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case "sight": return "bg-green-100 text-green-700 border-green-200";
            case "cafe": return "bg-yellow-100 text-yellow-700 border-yellow-200";
            case "lunch":
            case "dinner": return "bg-orange-100 text-orange-700 border-orange-200";
            case "event": return "bg-purple-100 text-purple-700 border-purple-200";
            case "transport": return "bg-blue-100 text-blue-700 border-blue-200";
            default: return "bg-gray-100 text-gray-700 border-gray-200";
        }
    };

    const getTypeName = (type: string) => {
        switch (type) {
            case "sight": return "観光";
            case "cafe": return "カフェ";
            case "lunch": return "昼食";
            case "dinner": return "夕食";
            case "event": return "体験";
            case "transport": return "移動";
            default: return "スポット";
        }
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`relative mb-4 bg-white rounded-xl border-2 shadow-sm transition-all overflow-hidden ${isDragging ? "border-blue-400 shadow-lg scale-[1.02]" : "border-gray-100 hover:border-gray-200"
                }`}
        >
            {/* Photo Banner */}
            {event.imageUrl && (
                <div className="w-full h-32 relative overflow-hidden">
                    <img
                        src={event.imageUrl}
                        alt={event.name}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                </div>
            )}

            <div className="flex gap-3 p-4">
                {/* Drag Handle */}
                <div
                    {...attributes}
                    {...listeners}
                    className="flex items-start pt-1 cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
                >
                    <GripVertical className="w-5 h-5" />
                </div>

                {/* Content - Clickable for detail */}
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onTap?.(event)}>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-md font-medium border ${getTypeColor(event.type)}`}>
                            {getTypeName(event.type)}
                        </span>
                        <div className="text-xs text-gray-500 flex items-center gap-1 bg-gray-50 px-1.5 py-0.5 rounded">
                            <Clock className="w-3 h-3 text-blue-500" />
                            約{event.duration}分
                        </div>
                    </div>

                    <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1 pr-8">{event.name}</h3>

                    {event.description && (
                        <p className="text-xs text-gray-500 mb-2 line-clamp-2">{event.description}</p>
                    )}

                    {event.tags && event.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                            {event.tags.map(tag => (
                                <span key={tag} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                    <Tag className="w-3 h-3" />
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}

                    <div className="flex items-center justify-between">
                        <div className="text-xs font-medium text-gray-500">
                            {event.budget > 0 ? (
                                <span>目安: ¥{event.budget.toLocaleString()}</span>
                            ) : (
                                <span>無料</span>
                            )}
                        </div>

                        {/* Swap Button */}
                        {onSwap && (
                            <button
                                onClick={() => onSwap(event)}
                                className="text-xs text-blue-500 hover:text-blue-700 font-medium flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors"
                            >
                                <RefreshCw className="w-3 h-3" />
                                別の候補
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Remove Button */}
            <button
                onClick={() => onRemove(event.timelineId)}
                className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition-colors p-1.5 rounded-full hover:bg-red-50 bg-white/80 backdrop-blur-sm"
                title="削除"
            >
                <Trash2 className="w-4 h-4" />
            </button>
        </div>
    );
}
