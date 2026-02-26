import { TransportOption } from '../types';

export const transportOptions: TransportOption[] = [
  {
    id: "transport_fast",
    type: "fast",
    title: "とにかく早く",
    description: "新幹線や特急をフル活用し、移動時間を最小限に。",
    estimatedTime: "1時間30分",
    estimatedCost: 8500,
    icon: "train",
  },
  {
    id: "transport_cheap",
    type: "cheap",
    title: "なるべく安く",
    description: "高速バスや普通列車を使い、費用を極力抑えます。",
    estimatedTime: "3時間",
    estimatedCost: 3000,
    icon: "bus",
  },
  {
    id: "transport_easy",
    type: "easy",
    title: "乗り換え少なく（楽）",
    description: "直行便や乗り換えが少ないルートを優先します。",
    estimatedTime: "2時間10分",
    estimatedCost: 6500,
    icon: "sofa",
  },
];
