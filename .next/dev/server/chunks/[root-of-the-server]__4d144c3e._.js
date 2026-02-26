module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/src/app/api/transport/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
// モックマスターデータ：各路線のセグメントを定義
// 本来はトラベルコやGoogle Flights等のAPIを利用してリアルタイム取得する想定
const ROUTES_DB = {
    "東京-福岡": [
        {
            id: "tokyo-fukuoka-fast",
            type: "fast",
            title: "直行フライト（LCC併用）",
            description: "とにかく早く目的地へ。空港アクセスの時間を含めても最速です。",
            estimatedTime: "約3時間30分",
            estimatedCost: 15000,
            icon: "Plane",
            segments: [
                {
                    mode: "train",
                    name: "都内〜羽田/成田",
                    durationMinutes: 60,
                    cost: 1200
                },
                {
                    mode: "flight",
                    name: "フライト (東京-福岡)",
                    durationMinutes: 120,
                    cost: 13500
                },
                {
                    mode: "train",
                    name: "福岡空港〜博多",
                    durationMinutes: 10,
                    cost: 260
                }
            ]
        },
        {
            id: "tokyo-fukuoka-cheap",
            type: "cheap",
            title: "夜行バス＋フェリー",
            description: "宿泊費を浮かせつつ、ゆったり船旅を楽しむ超節約ルート。",
            estimatedTime: "約18時間",
            estimatedCost: 8500,
            icon: "Ship",
            segments: [
                {
                    mode: "bus",
                    name: "夜行バス (東京〜大阪)",
                    durationMinutes: 540,
                    cost: 3500
                },
                {
                    mode: "ferry",
                    name: "名門大洋フェリー (大阪〜新門司)",
                    durationMinutes: 480,
                    cost: 4500
                },
                {
                    mode: "bus",
                    name: "無料送迎バス〜小倉〜博多",
                    durationMinutes: 60,
                    cost: 500
                }
            ]
        },
        {
            id: "tokyo-fukuoka-easy",
            type: "easy",
            title: "新幹線（のぞみ）",
            description: "乗り換えなしで一直線。PC作業や駅弁を楽しみながら快適に移動。",
            estimatedTime: "約5時間",
            estimatedCost: 23000,
            icon: "Train",
            segments: [
                {
                    mode: "train",
                    name: "東海道・山陽新幹線",
                    durationMinutes: 300,
                    cost: 23000
                }
            ]
        }
    ],
    // デフォルト・フォールバック
    "default": [
        {
            id: "default-fast",
            type: "fast",
            title: "飛行機（直行便）",
            description: "最速の移動手段。時間を有効活用したい方に。",
            estimatedTime: "約2時間",
            estimatedCost: 20000,
            icon: "Plane",
            segments: [
                {
                    mode: "flight",
                    name: "航空機利用",
                    durationMinutes: 120,
                    cost: 20000
                }
            ]
        },
        {
            id: "default-cheap",
            type: "cheap",
            title: "高速バス",
            description: "時間はかかりますが、最も安価な移動手段。",
            estimatedTime: "約8時間",
            estimatedCost: 5000,
            icon: "Bus",
            segments: [
                {
                    mode: "bus",
                    name: "高速バス利用",
                    durationMinutes: 480,
                    cost: 5000
                }
            ]
        },
        {
            id: "default-easy",
            type: "easy",
            title: "新幹線 / 特急",
            description: "乗換が少なく、揺れも少ない快適な移動。",
            estimatedTime: "約4時間",
            estimatedCost: 15000,
            icon: "Train",
            segments: [
                {
                    mode: "train",
                    name: "鉄道特急利用",
                    durationMinutes: 240,
                    cost: 15000
                }
            ]
        }
    ]
};
async function GET(request) {
    const { searchParams } = new URL(request.url);
    const origin = searchParams.get('origin') || '東京';
    const destination = searchParams.get('destination') || '福岡';
    const routeKey = `${origin}-${destination}`;
    // DBに定義されたルートか、デフォルトを返す
    // 実際の実装では距離計算などのアルゴリズムを用いて動的生成が可能
    const options = ROUTES_DB[routeKey] || ROUTES_DB["default"];
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(options);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__4d144c3e._.js.map