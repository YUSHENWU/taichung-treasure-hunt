import React, { useState } from 'react';
import {
  AlertTriangle,
  Bus,
  Clock,
  TrainFront,
  Utensils,
  X,
} from 'lucide-react';
import { STAGES } from '../data/stages';

interface TransportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TransportModal: React.FC<TransportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'routes' | 'budget'>('routes');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transport-modal-title"
    >
      <div className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FDF8EE] border-2 border-stone-800 shadow-2xl overflow-hidden animate-fade-slide">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-stone-900 text-amber-50">
          <div className="flex items-center gap-2.5">
            <Bus className="w-6 h-6 text-amber-400 shrink-0" />
            <h2 id="transport-modal-title" className="text-lg font-bold tracking-wide">
              兩日交通・餐飲・經費規劃
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-700 active:bg-stone-600 transition-colors"
            aria-label="關閉總表"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-3 bg-stone-100 border-b border-stone-200">
          <button
            type="button"
            onClick={() => setActiveTab('routes')}
            className={`py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
              activeTab === 'routes'
                ? 'bg-stone-900 text-amber-300 shadow-xs'
                : 'bg-white text-stone-700 border border-stone-300'
            }`}
          >
            各站交通與休館提醒
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('budget')}
            className={`py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
              activeTab === 'budget'
                ? 'bg-stone-900 text-amber-300 shadow-xs'
                : 'bg-white text-stone-700 border border-stone-300'
            }`}
          >
            兩日 NT$2,000 預算規劃
          </button>
        </div>

        {activeTab === 'routes' ? (
          <>
            {/* Highlight Banner */}
            <div className="px-5 py-3 bg-rose-100 border-b border-rose-300 flex items-start gap-2.5 text-rose-950 text-xs sm:text-sm">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">兩日安全與休館提醒：</span>
                <span>
                  <strong>第一天需於 17:30 前抵達南屯</strong>（安全第一、切勿奔跑）。另{' '}
                  <strong>臺中市孔廟</strong> 與 <strong>臺中國家歌劇院</strong>{' '}
                  週一休館；<strong>國家漫畫博物館</strong> 室內展館週二休館。
                </span>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {STAGES.map((stage) => (
                <div
                  key={stage.id}
                  className="rounded-2xl bg-white border border-stone-300 p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl" aria-hidden="true">
                        {stage.emoji}
                      </span>
                      <h3 className="font-bold text-stone-900 text-base">
                        {stage.isHidden
                          ? stage.title
                          : `第 ${stage.stageNumber} 關：${stage.title}`}
                      </h3>
                    </div>
                    {stage.closedBadge && (
                      <span className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
                        {stage.closedBadge}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5 text-sm text-stone-700 leading-relaxed">
                    <p className="flex items-start gap-2">
                      <Bus className="w-4 h-4 text-amber-700 shrink-0 mt-1" />
                      <span>{stage.transport}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Clock className="w-4 h-4 text-stone-500 shrink-0 mt-1" />
                      <span>{stage.openingHours}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* 兩日行程節奏建議 */}
            <div className="rounded-2xl bg-amber-50 border-2 border-amber-400 p-4 space-y-1.5 text-xs sm:text-sm text-amber-950">
              <div className="font-black text-amber-900">
                🗓️ 兩日安全配速建議（每組 4 人・公費 NT$ 2,000 為單位）
              </div>
              <p>
                • <strong>Day 1（市區文化線）：</strong>舊車站/宮原 → 臺中公園 → 孔廟 → 國美館／漫畫館（約 4–5 關），<strong>17:30 前搭公車／捷運抵達南屯會合休息</strong>。
              </p>
              <p>
                • <strong>Day 2（西屯海線＆終極解密）：</strong>科博館/植物園 → 歌劇院 → 東海教堂 → 追分車站，集齊 8 塊 GPS 座標前往南屯終點領獎！
              </p>
            </div>

            {/* 大眾交通費用規劃 */}
            <div className="rounded-2xl bg-white border-2 border-stone-800 p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-black text-stone-900 text-base">
                <TrainFront className="w-5 h-5 text-sky-700" />
                <span>兩日大眾交通費（約 NT$ 250–450 / 組）</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-stone-700 leading-relaxed">
                <li>
                  • <strong>臺中市區公車＋捷運（兩天）：</strong>
                  綁定台中市民卡享「雙十公車」前 10 公里免費；未綁卡刷悠遊卡／一卡通（兒童半價、幼稚園免費），兩天單組 4 人公車＋捷運約{' '}
                  <strong>NT$ 150–320</strong>。
                </li>
                <li>
                  • <strong>台鐵區間車（臺中 ↔ 追分車站）：</strong>
                  成人單程 NT$ 20、兒童 NT$ 10、幼稚園免費，單組 4 人來回約{' '}
                  <strong>NT$ 80–120</strong>。
                </li>
              </ul>
            </div>

            {/* 餐飲與補給費用規劃 */}
            <div className="rounded-2xl bg-white border-2 border-stone-800 p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-black text-stone-900 text-base">
                <Utensils className="w-5 h-5 text-amber-700" />
                <span>兩日餐飲與補給費（約 NT$ 1,400–1,600 / 組）</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-stone-700 leading-relaxed">
                <li>
                  • <strong>Day 1 午餐＋飲水點心：</strong>4 人平價餐點與消暑補給約{' '}
                  <strong>NT$ 700–800</strong>。
                </li>
                <li>
                  • <strong>Day 2 午餐＋飲水點心：</strong>4 人午餐與車站點心約{' '}
                  <strong>NT$ 700–800</strong>。
                </li>
                <li className="pt-1 text-emerald-900 font-bold">
                  👉 兩天交通＋餐飲合計剛好以 <strong>NT$ 2,000 / 組</strong>{' '}
                  為單位控制！終點戰利品則另外由孩子闖關賺取（每人 NT$ 300–800）。
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 bg-white border-t border-stone-200">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl bg-stone-900 text-white font-bold text-base active:scale-[0.99] transition-transform"
          >
            我知道了，關閉總表
          </button>
        </div>
      </div>
    </div>
  );
};
