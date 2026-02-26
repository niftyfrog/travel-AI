export type AppStateStatus = "input" | "transport" | "itinerary" | "local";

export type SpotType = "sight" | "cafe" | "event" | "lunch" | "dinner" | "transport" | "custom";

export interface Spot {
    id: string;
    type: SpotType;
    name: string;
    duration: number; // in minutes
    budget: number;
    tags?: string[];
    description?: string;
    imageUrl?: string; // 店舗/スポットの写真URL
    address?: string;  // 住所
    phone?: string;    // 電話番号
    url?: string;      // 公式サイトやホットペッパーURL
    genre?: string;    // ジャンル名
    subGenre?: string; // サブジャンル
    catchCopy?: string; // おすすめポイント・名物料理
}

export type TimeSlot = "morning" | "lunch" | "afternoon" | "dinner";

export interface TimelineEvent extends Spot {
    timelineId: string; // unique id for timeline to allow duplicates of spots
    timeSlot?: TimeSlot; // newly added flexible block concept
    startTime?: string; // keeping optional for backward compatibility or strict events
    endTime?: string;   // keeping optional
}

export interface TransportSegment {
    mode: "flight" | "train" | "bus" | "ferry" | "car" | "walk";
    name: string;
    durationMinutes: number;
    cost: number;
}

export interface TransportOption {
    id: string;
    type: "fast" | "cheap" | "easy";
    title: string;
    description: string;
    estimatedTime: string;
    estimatedCost: number;
    icon: string;
    segments?: TransportSegment[]; // Breakdown of the multi-modal journey
}

export interface UserInput {
    origin: string;
    destination: string;
    specificSpots?: string; // 漠然とした目的や具体的に行きたい場所（例: "札幌時計台に行きたい", "自然に触れたい"）
    startDate: string;
    endDate: string;
    mainPurpose: string;
    physicallyLevel: number; // 1 to 5
    budgetLevel: number;     // 1 to 5
}
