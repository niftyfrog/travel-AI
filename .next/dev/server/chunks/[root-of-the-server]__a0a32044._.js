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
"[project]/src/app/api/spots/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
// Bypass SSL certification errors in local dev environments
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const RAKUTEN_APP_ID = process.env.RAKUTEN_APP_ID;
const RAKUTEN_ACCESS_KEY = process.env.RAKUTEN_ACCESS_KEY;
const HOTPEPPER_API_KEY = process.env.HOTPEPPER_API_KEY;
// ==========================================
// Wikipedia 検索（観光スポット・ユーザー希望用）
// ==========================================
async function searchWikipedia(keyword, spotType) {
    const encodedWord = encodeURIComponent(keyword);
    const wikiUrl = `https://ja.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodedWord}&utf8=&format=json&srlimit=10`;
    const response = await fetch(wikiUrl, {
        cache: 'no-store',
        headers: {
            'User-Agent': 'TravelAI/1.0 (https://example.com; travel-ai@example.com)',
            'Accept': 'application/json'
        }
    });
    if (!response.ok) return [];
    const data = await response.json();
    const results = data?.query?.search || [];
    // 検索キーワードから目的地名を抽出（最初の単語）
    const destinationName = keyword.split(/\s+/)[0];
    // 不適切な結果をフィルタリング
    const filterPatterns = [
        /^.{1,4}[市県区町村]$/,
        /^.{1,3}区\s?\(.+\)$/,
        /曖昧さ回避/,
        /\(行政区\)/,
        /郵便局/,
        /一覧$/,
        /の観光地$/,
        /^.{1,4}駅$/,
        /^(紅葉|桜|花火|祭り|温泉)$/,
        /学校|大学|高等学校|中学校|小学校/,
        /株式会社|有限会社/,
        // メディア・芸能
        /放送|テレビ|ラジオ|エフエム|FM|新聞社|出版/,
        /少女隊|AKB|HKT|SKE|NMB|乃木坂|欅坂|日向坂|48$/,
        /バンド|アイドル|歌手|俳優|女優|芸人/,
        // スポーツ
        /ドーム$|スタジアム$|アリーナ$/,
        /ホークス|アビスパ|ソフトバンク|サッカー|野球|J1|J2|J3/,
        // 行政・政治・歴史
        /議会|市長|知事|選挙/,
        /藩$|藩主|城下町/,
        /堰$/,
        /^天神\s?\(/,
        // 料理（観光スポット検索なのに食べ物が出る場合）
        /^(ゲーン|アイルランド|フランス|イタリア|アメリカ).*(料理|菓子)$/
    ];
    const filtered = results.filter((item)=>{
        const title = item.title;
        if (filterPatterns.some((p)=>p.test(title))) return false;
        const snippet = (item.snippet || '').replace(/<[^>]*>?/gm, '');
        if (snippet.includes('郵便番号') || snippet.includes('xxx')) return false;
        // 目的地と無関係な結果を除外（タイトルまたはスニペットに目的地名を含む）
        if (spotType === 'sight' && destinationName.length >= 2) {
            const mentionsDest = title.includes(destinationName) || snippet.includes(destinationName);
            if (!mentionsDest) return false;
        }
        // 観光スポット検索の場合、スニペットに観光関連の単語が含まれているかチェック
        if (spotType === 'sight') {
            const tourismWords = [
                '観光',
                '名所',
                '公園',
                '神社',
                '寺',
                '城',
                '遺跡',
                '史跡',
                '博物館',
                '美術館',
                '庭園',
                '景勝',
                '展望',
                '記念',
                'タワー',
                '跡',
                '文化財',
                '世界遺産',
                '重要',
                '国宝',
                '天然記念',
                '海岸',
                '温泉',
                '島',
                '滝',
                '山',
                '湖',
                '市民',
                '憩い',
                '散策',
                '桜',
                '花見',
                '祭'
            ];
            const hasRelevantContent = tourismWords.some((w)=>title.includes(w) || snippet.includes(w));
            if (!hasRelevantContent) return false;
        }
        return true;
    });
    return filtered.slice(0, 5).map((item, index)=>{
        let cleanSnippet = item.snippet.replace(/<[^>]*>?/gm, '').trim();
        if (cleanSnippet.length > 80) cleanSnippet = cleanSnippet.substring(0, 80) + '...';
        return {
            id: `wiki_${spotType}_${index}_${item.pageid}`,
            type: 'sight',
            name: item.title,
            duration: [
                60,
                90,
                120
            ][index % 3],
            budget: 1000,
            tags: spotType === 'wish' ? [
                'Web検索',
                'あなたの希望'
            ] : [
                'Web検索'
            ],
            description: cleanSnippet || `${item.title}の詳細情報`
        };
    });
}
// ==========================================
// 楽天トラベル キーワード検索（宿泊施設用）
// ==========================================
async function searchRakutenTravel(keyword) {
    if (!RAKUTEN_APP_ID || !RAKUTEN_ACCESS_KEY) {
        console.warn('[API] Rakuten APP ID or Access Key not configured, skipping.');
        return [];
    }
    const url = `https://openapi.rakuten.co.jp/engine/api/Travel/KeywordHotelSearch/20170426?applicationId=${RAKUTEN_APP_ID}&accessKey=${RAKUTEN_ACCESS_KEY}&keyword=${encodeURIComponent(keyword)}&format=json&hits=5`;
    console.log(`[API] Rakuten Travel: keyword=${keyword}`);
    const response = await fetch(url, {
        cache: 'no-store',
        headers: {
            'Referer': 'http://localhost:3000/',
            'User-Agent': 'TravelAI/1.0'
        }
    });
    if (!response.ok) {
        console.error(`[API] Rakuten Travel error: ${response.status}`);
        return [];
    }
    const data = await response.json();
    const hotels = data?.hotels || [];
    return hotels.map((h, index)=>{
        const info = h?.hotel?.[0]?.hotelBasicInfo;
        if (!info) return null;
        return {
            id: `rakuten_hotel_${index}_${info.hotelNo}`,
            type: 'sight',
            name: info.hotelName,
            duration: 30,
            budget: info.hotelMinCharge || 5000,
            tags: [
                '楽天トラベル',
                '宿泊'
            ],
            description: `${info.address1}${info.address2} - ${info.hotelSpecial?.substring(0, 60) || '宿泊施設'}`
        };
    }).filter(Boolean);
}
// ==========================================
// ホットペッパーグルメ 検索（レストラン・カフェ用）
// ==========================================
async function searchHotPepper(keyword, genre, count = 5) {
    if (!HOTPEPPER_API_KEY) {
        console.warn('[API] HotPepper API key not configured, falling back to Wikipedia.');
        return [];
    }
    let url = `https://webservice.recruit.co.jp/hotpepper/gourmet/v1/?key=${HOTPEPPER_API_KEY}&keyword=${encodeURIComponent(keyword)}&format=json&count=${count}`;
    if (genre) {
        url += `&genre=${genre}`;
    }
    console.log(`[API] HotPepper: keyword=${keyword}, genre=${genre || 'all'}`);
    const response = await fetch(url, {
        cache: 'no-store'
    });
    if (!response.ok) {
        console.error(`[API] HotPepper error: ${response.status}`);
        return [];
    }
    const data = await response.json();
    const shops = data?.results?.shop || [];
    return shops.map((shop, index)=>({
            id: `hp_${index}_${shop.id}`,
            type: genre === 'G014' ? 'cafe' : 'lunch',
            name: shop.name,
            duration: genre === 'G014' ? 45 : 60,
            budget: (()=>{
                const avg = shop.budget?.average || '';
                const match = avg.match(/(\d+)/);
                return match ? parseInt(match[1]) : 1500;
            })(),
            tags: [
                'ホットペッパー',
                shop.genre?.name || 'グルメ'
            ].filter(Boolean),
            description: shop.access || shop.name,
            catchCopy: shop.catch || undefined,
            imageUrl: shop.photo?.pc?.l || shop.photo?.mobile?.l || undefined,
            address: shop.address || undefined,
            phone: shop.tel || undefined,
            url: shop.urls?.pc || shop.urls?.sp || undefined,
            genre: shop.genre?.name || undefined,
            subGenre: shop.sub_genre?.name || undefined
        }));
}
async function GET(request) {
    console.log(`[API SPOT] Request received: ${request.url}`);
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('keyword') || '福岡';
    const type = searchParams.get('type') || 'sight';
    const genreCode = searchParams.get('genreCode') || '';
    console.log(`[API SPOT] Params: query=${query}, type=${type}, genreCode=${genreCode}`);
    try {
        let spots = [];
        switch(type){
            case 'sight':
                {
                    // 観光スポット: 複数の具体的キーワードで検索してマージ
                    const searchQueries = [
                        `${query} 公園 庭園`,
                        `${query} 神社 寺院 仏閣`,
                        `${query} タワー 展望台 美術館 博物館`
                    ];
                    const allResults = [];
                    const seenNames = new Set();
                    for (const sq of searchQueries){
                        const results = await searchWikipedia(sq, 'sight');
                        for (const r of results){
                            if (!seenNames.has(r.name)) {
                                allResults.push(r);
                                seenNames.add(r.name);
                            }
                        }
                        if (allResults.length >= 4) break;
                        await new Promise((r)=>setTimeout(r, 300));
                    }
                    spots = allResults.slice(0, 5);
                    break;
                }
            case 'wish':
                // ユーザーの希望: Wikipedia でそのまま検索
                spots = await searchWikipedia(query, 'wish');
                break;
            case 'lunch':
            case 'dinner':
                {
                    // 飲食店: ホットペッパーを優先、なければWikipedia
                    const searchGenre = genreCode || undefined;
                    const hpResults = await searchHotPepper(`${query} ${type === 'dinner' ? 'ディナー' : 'ランチ'}`, searchGenre, 8);
                    if (hpResults.length > 0) {
                        spots = hpResults.map((s)=>({
                                ...s,
                                type: type,
                                budget: type === 'dinner' ? 4000 : 1500
                            }));
                    } else {
                        spots = await searchWikipedia(`${query} 名物料理`, type);
                    }
                    break;
                }
            case 'cafe':
                {
                    // カフェ: ホットペッパーを優先（ジャンル: G014=カフェ/スイーツ）
                    const cafeGenre = genreCode || 'G014';
                    const hpCafes = await searchHotPepper(`${query} カフェ`, cafeGenre, 8);
                    if (hpCafes.length > 0) {
                        spots = hpCafes;
                    } else {
                        spots = await searchWikipedia(`${query} カフェ`, 'cafe');
                    }
                    break;
                }
            case 'event':
                // イベント: Wikipedia
                spots = await searchWikipedia(`${query} イベント マルシェ フェス`, 'event');
                spots = spots.map((s, i)=>{
                    const prefixes = [
                        "週末マルシェ in ",
                        "青空フェス: ",
                        "期間限定ポップアップ: "
                    ];
                    return {
                        ...s,
                        name: `${prefixes[i % 3]} ${s.name}`,
                        tags: [
                            '期間限定',
                            '本日開催'
                        ],
                        type: 'event',
                        duration: 90,
                        budget: 2000
                    };
                });
                break;
            case 'hotel':
                // 宿泊: 楽天トラベル
                spots = await searchRakutenTravel(query);
                break;
            default:
                spots = await searchWikipedia(`${query} 観光`, type);
        }
        // フォールバック
        if (spots.length === 0) {
            spots = [
                {
                    id: `fallback_${type}_${Date.now()}`,
                    type: type,
                    name: `${query}の定番スポット`,
                    duration: 90,
                    budget: 1000,
                    tags: [
                        '定番'
                    ],
                    description: '検索でデータが取得できなかった場合の予備データです。'
                }
            ];
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(spots);
    } catch (error) {
        console.error('[API SPOT] Error:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json([]);
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__a0a32044._.js.map