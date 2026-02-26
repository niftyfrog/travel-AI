"use client";

import { useItineraryStore } from "@/store/itineraryStore";
import { useRouter } from "next/navigation";
import { MapPin, Calendar, HeartPulse, Wallet, ArrowRight } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { userInput, setUserInput, setTimeline } = useItineraryStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTimeline([]); // Clear old timeline to force regeneration for new destination
    router.push("/transport");
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <main className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-20">
            <svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L2.5 8l6.4 3.3L6 14l-3.2-.8c-.4-.1-.8.1-1 .5L1 15l4 2 2 4 .9-.8c.4-.2.6-.6.5-1L7.6 16l2.7-2.9 3.3 6.4c.2.5.8.9 1.4.6l1.2-1.2c.4-.2.7-.6.6-1.1z" /></svg>
          </div>
          <h1 className="text-3xl font-bold mb-2 relative z-10">Travel AI</h1>
          <p className="text-blue-100 relative z-10">あなただけの完璧なタイムラインを</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-500" />
              基本情報
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">出発地</label>
                <input
                  type="text"
                  required
                  placeholder="例: 東京"
                  value={userInput.origin}
                  onChange={(e) => setUserInput({ origin: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">目的地</label>
                <input
                  type="text"
                  required
                  placeholder="例: 福岡"
                  value={userInput.destination}
                  onChange={(e) => setUserInput({ destination: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">出発日</label>
                <input
                  type="date"
                  required
                  value={userInput.startDate}
                  onChange={(e) => setUserInput({ startDate: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">帰着日</label>
                <input
                  type="date"
                  required
                  value={userInput.endDate}
                  onChange={(e) => setUserInput({ endDate: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-500" />
                旅のメイン目的
              </label>
              <select
                value={userInput.mainPurpose}
                onChange={(e) => setUserInput({ mainPurpose: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
              >
                <option value="観光">観光・名所めぐり</option>
                <option value="グルメ">グルメ・食べ歩き</option>
                <option value="リラックス">リラックス・温泉</option>
                <option value="アクティビティ">アクティビティ・体験</option>
                <option value="推し活">ライブ・推し活</option>
              </select>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">旅の希望・行きたい場所</h2>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-pink-500" />
                自由に希望を書いてください（任意）
              </label>
              <textarea
                rows={3}
                placeholder="例: 札幌時計台に行きたい。ジンギスカンが食べたい。基本はのんびりしたい。"
                value={userInput.specificSpots || ""}
                onChange={(e) => setUserInput({ specificSpots: e.target.value })}
                className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none shadow-sm text-sm"
              />
              <p className="text-xs text-gray-400">
                ここに入力された情報をもとに、AIがしおりの場所や時間配分を組み立てます。
              </p>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl active:scale-95"
            >
              交通手段の候補を見る
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

        </form>
      </main>
    </div>
  );
}
