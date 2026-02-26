import { create } from 'zustand';
import { TimelineEvent, TransportOption, UserInput } from '../types';

interface ItineraryState {
    userInput: UserInput;
    setUserInput: (input: Partial<UserInput>) => void;

    selectedTransport: TransportOption | null;
    setSelectedTransport: (transport: TransportOption) => void;

    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;

    timeline: TimelineEvent[];
    setTimeline: (timeline: TimelineEvent[]) => void;

    // Handlers for Timeline interactions
    addEvent: (event: Omit<TimelineEvent, 'timelineId'>, index?: number) => void;
    removeEvent: (timelineId: string) => void;
    reorderEvents: (activeId: string, overId: string) => void;

    // Async Action to generate timeline using the API
    generateItineraryAsync: () => Promise<void>;
}

const initialUserInput: UserInput = {
    origin: "",
    destination: "福岡",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    mainPurpose: "観光",
    physicallyLevel: 3,
    budgetLevel: 3,
};

export const useItineraryStore = create<ItineraryState>((set, get) => ({
    userInput: initialUserInput,
    setUserInput: (input) => set((state) => ({
        userInput: { ...state.userInput, ...input }
    })),

    selectedTransport: null,
    setSelectedTransport: (transport) => set({ selectedTransport: transport }),

    isLoading: false,
    setIsLoading: (loading) => set({ isLoading: loading }),

    timeline: [],
    setTimeline: (timeline) => set({ timeline }),

    addEvent: (event, index) => set((state) => {
        const newEvent: TimelineEvent = {
            ...event,
            timelineId: `${event.id}_${Date.now()}`,
        };
        const newTimeline = [...state.timeline];
        if (typeof index === 'number') {
            newTimeline.splice(index, 0, newEvent);
        } else {
            newTimeline.push(newEvent);
        }
        return { timeline: newTimeline };
    }),

    removeEvent: (timelineId) => set((state) => ({
        timeline: state.timeline.filter(e => e.timelineId !== timelineId)
    })),

    reorderEvents: (activeId, overId) => set((state) => {
        const oldIndex = state.timeline.findIndex(e => e.timelineId === activeId);
        const newIndex = state.timeline.findIndex(e => e.timelineId === overId);

        if (oldIndex === -1 || newIndex === -1) return state;

        const newTimeline = [...state.timeline];
        const [movedItem] = newTimeline.splice(oldIndex, 1);
        newTimeline.splice(newIndex, 0, movedItem);

        return { timeline: newTimeline };
    }),

    generateItineraryAsync: async () => {
        set({ isLoading: true });
        try {
            const { destination, specificSpots, mainPurpose } = get().userInput;
            const dest = destination || '福岡';

            // 順次実行（Wikipedia 429対策: 並列ではなく直列で少し間隔をあける）
            const urls = [
                `/api/spots?keyword=${encodeURIComponent(dest)}&type=sight`,
                `/api/spots?keyword=${encodeURIComponent(dest)}&type=cafe`,
                `/api/spots?keyword=${encodeURIComponent(dest)}&type=lunch`,
            ];

            // specificSpots（自由記述）がある場合、内容を分析して適切なAPIに振り分け
            // 食べ物系 → ホットペッパー、観光系 → Wikipedia
            const foodKeywords = ['食べたい', '食べる', 'ランチ', 'ディナー', 'グルメ', '料理',
                'ラーメン', '寿司', 'すし', 'カフェ', 'スイーツ', 'パスタ', '焼肉', 'ジンギスカン',
                'うどん', 'そば', '蕎麦', 'カレー', '海鮮', '刺身', 'ステーキ', '鳥', '鶏',
                'もつ鍋', '水炊き', '明太子', '餃子', 'ピザ', 'パン', 'ケーキ', 'チーズ',
                '居酒屋', 'バー', '飲み', '飲む', 'ワイン', 'ビール', '日本酒', 'お好み焼き',
                'たこ焼き', '天ぷら', 'とんかつ', '唐揚げ', 'カツ丼', '丼', '定食'];

            let userWishSpots: any[] = [];    // 観光系の希望
            let userFoodWishSpots: any[] = []; // 食べ物系の希望

            if (specificSpots && specificSpots.trim()) {
                const rawText = specificSpots.trim();
                const cleaned = rawText
                    .replace(/に行きたい|が食べたい|を食べたい|を見たい|に寄りたい|が見たい|したい|行きたい|食べたい|見たい|が好き|。|、/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim();

                // 食べ物系の希望かどうかを判定
                const isFood = foodKeywords.some(kw => rawText.includes(kw));

                if (cleaned) {
                    if (isFood) {
                        // 食べ物系 → ホットペッパーで検索
                        // 曖昧な表現（「地元のもの」「名物」等）の場合はキーワードを補強
                        const vaguePatterns = ['地元', '名物', 'ご当地', '郷土', '有名', 'おすすめ', 'その地方', 'その土地', '現地'];
                        const isVague = vaguePatterns.some(kw => rawText.includes(kw)) || cleaned.length <= 3;
                        const foodSearchKeyword = isVague
                            ? `${dest} 名物 ご当地グルメ`
                            : `${dest} ${cleaned}`;
                        try {
                            const res = await fetch(`/api/spots?keyword=${encodeURIComponent(foodSearchKeyword)}&type=lunch`);
                            const json = await res.json();
                            userFoodWishSpots = Array.isArray(json) ? json : [];
                            // タグに「あなたの希望」を追加
                            userFoodWishSpots = userFoodWishSpots.map((s: any) => ({
                                ...s,
                                tags: [...(s.tags || []), 'あなたの希望'],
                            }));
                        } catch { userFoodWishSpots = []; }
                        await new Promise(r => setTimeout(r, 500));
                    } else {
                        // 観光系 → Wikipediaで検索
                        try {
                            const res = await fetch(`/api/spots?keyword=${encodeURIComponent(cleaned)}&type=wish`);
                            const json = await res.json();
                            userWishSpots = Array.isArray(json) ? json : [];
                        } catch { userWishSpots = []; }
                        await new Promise(r => setTimeout(r, 500));
                    }
                }
            }

            // 残りを順次取得（各リクエスト間に500ms待機）
            const jsons: any[] = [];
            for (let i = 0; i < urls.length; i++) {
                try {
                    const res = await fetch(urls[i]);
                    const json = await res.json();
                    jsons.push(Array.isArray(json) ? json : []);
                } catch {
                    jsons.push([]);
                }
                if (i < urls.length - 1) {
                    await new Promise(r => setTimeout(r, 500));
                }
            }

            const sights = jsons[0] || [];
            const cafes = jsons[1] || [];
            const foods = jsons[2] || [];

            // 取得したデータからスケジュールを構築
            const itinerary: any[] = [];
            const addedNames = new Set<string>();

            const addSpot = (spot: any) => {
                if (spot && !addedNames.has(spot.name)) {
                    itinerary.push(spot);
                    addedNames.add(spot.name);
                }
            };

            // ① ユーザーの希望スポット（観光系）を午前に追加
            if (userWishSpots.length > 0) {
                addSpot(userWishSpots[0]);
                if (userWishSpots.length > 1) addSpot(userWishSpots[1]);
            }

            // ② 定番の観光スポット（ユーザー希望で埋まらなかった分）
            if (itinerary.length < 1 && sights.length > 0) addSpot(sights[0]);

            // ③ ランチ — ユーザーの食べ物希望を最優先！
            if (userFoodWishSpots.length > 0) {
                addSpot(userFoodWishSpots[0]);
            } else if (foods.length > 0) {
                addSpot(foods[0]);
            }

            // ④ 午後の観光
            if (sights.length > 1) addSpot(sights[1]);
            if (sights.length > 2 && itinerary.length < 4) addSpot(sights[2]);

            // ⑤ カフェ（午後）
            if (cafes.length > 0) addSpot(cafes[0]);

            // ⑥ ディナー — 通常の飲食店検索から（食べ物希望はランチに入っているので重複させない）
            if (foods.length > 1) {
                const dinner = { ...foods[1], type: 'dinner', budget: 4000 };
                addSpot(dinner);
            } else if (foods.length > 0 && userFoodWishSpots.length > 0) {
                // ランチがユーザー希望で埋まった場合、通常のランチ結果をディナーに
                const dinner = { ...foods[0], type: 'dinner', budget: 4000 };
                addSpot(dinner);
            }

            // フォールバック（APIがすべて空だった場合）
            if (itinerary.length === 0) {
                itinerary.push({ id: "fb1", type: "sight", name: `${dest}の定番スポット`, duration: 90, budget: 1000, tags: ["予備"] });
                itinerary.push({ id: "fb2", type: "lunch", name: `${dest}のご当地グルメ`, duration: 60, budget: 1500, tags: ["予備"] });
            }

            // 時間帯（TimeSlot）をスポットのタイプに基づいて割り当て
            const getSlotForType = (type: string): "morning" | "lunch" | "afternoon" | "dinner" => {
                switch (type) {
                    case 'lunch': return 'lunch';
                    case 'dinner': return 'dinner';
                    case 'cafe': return 'afternoon';
                    case 'sight':
                    case 'event':
                    default: return 'morning';
                }
            };

            // 午前に複数ある場合は2つ目以降を午後に移す
            let morningCount = 0;
            const timelineEvents: TimelineEvent[] = itinerary.map((spot, index) => {
                let assignedSlot = getSlotForType(spot.type);

                if (assignedSlot === 'morning') {
                    morningCount++;
                    if (morningCount > 1) {
                        assignedSlot = 'afternoon';
                    }
                }

                return {
                    ...spot,
                    timelineId: `${spot.id}_scrape_${index}_${Date.now()}`,
                    timeSlot: assignedSlot
                };
            });

            set({ timeline: timelineEvents });
        } catch (error) {
            console.error("Failed to generate itinerary:", error);
            // エラー時はダミーデータでフォールバック
            set({
                timeline: [
                    { id: "err1", timelineId: "e1", type: "sight", name: "エラー発生: 観光スポット", duration: 60, budget: 0, timeSlot: "morning" as const }
                ]
            });
        } finally {
            set({ isLoading: false });
        }
    },
}));
