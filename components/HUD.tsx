
import React, { useState, useEffect, useRef } from 'react';
import { ArrayState } from '../types';
import { getCultivationInsight } from '../services/geminiService';

interface HUDProps {
  state: ArrayState;
  isMouseMode?: boolean;
  isShowcase?: boolean; // 新增
}

const COOLDOWN_MS = 15000;
const CACHE_EXPIRY_MS = 300000;

const HUD: React.FC<HUDProps> = ({ state, isMouseMode, isShowcase }) => {
  const [insight, setInsight] = useState("剑意温养中...");
  const [loading, setLoading] = useState(false);
  
  const lastCallTime = useRef<number>(0);
  const cache = useRef<Record<string, { text: string; timestamp: number }>>({});
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const fetchWithControl = async () => {
      const now = Date.now();
      const cacheKey = `${state}-${isShowcase ? 'SHOWCASE' : 'ARRAY'}`;

      if (cache.current[cacheKey] && (now - cache.current[cacheKey].timestamp < CACHE_EXPIRY_MS)) {
        setInsight(cache.current[cacheKey].text);
        return;
      }
      if (now - lastCallTime.current < COOLDOWN_MS) {
        if (!cache.current[cacheKey]) {
          const placeholders: any = {
            IDLE: "青光内敛，待机而发。",
            ATTACK: "锋芒毕露，气势如虹。",
            DEFENSE: "稳如泰山，坚不可摧。",
            GREAT_GENG: "金丝缠绕，剑阵初显。"
          };
          setInsight(placeholders[state] || "领悟剑意中...");
        }
        return;
      }
      setLoading(true);
      const prompt = isShowcase 
        ? `Role: Sword Master. Task: 1 mystical sentence about inspecting the beauty of a single Azure Bamboo Cloud-Sword in ${state} mode.`
        : `Role: Sword Array Master. Task: 1 mystical sentence about the array formation in ${state} mode.`;
        
      const text = await getCultivationInsight(state); // 保持原有接口，简化处理
      lastCallTime.current = Date.now();
      cache.current[cacheKey] = { text, timestamp: Date.now() };
      setInsight(text);
      setLoading(false);
    };

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(fetchWithControl, 800);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [state, isShowcase]);

  const getStateColor = () => {
    if (isShowcase) return 'text-purple-400 border-purple-400 shadow-[0_0_15px_rgba(192,132,252,0.3)]';
    switch (state) {
      case ArrayState.GREAT_GENG: return 'text-yellow-400 border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]';
      case ArrayState.ATTACK: return 'text-red-400 border-red-400';
      case ArrayState.DEFENSE: return 'text-blue-400 border-blue-400';
      default: return 'text-teal-400 border-teal-400';
    }
  };

  return (
    <div className="absolute top-4 right-4 w-80 pointer-events-none select-none font-sans">
      {/* Control Mode Badge */}
      <div className="flex justify-end mb-2 gap-2">
        <div className={`px-2 py-1 text-[9px] uppercase tracking-widest border rounded backdrop-blur-md flex items-center gap-2 ${isShowcase ? 'border-purple-500/50 text-purple-400 bg-purple-950/20' : 'border-teal-500/50 text-teal-400 bg-teal-950/20'}`}>
          <i className={`fas ${isShowcase ? 'fa-gem' : 'fa-layer-group'} text-[8px]`}></i>
          {isShowcase ? '灵剑鉴赏中' : '剑阵布设中'}
        </div>
        <div className={`px-2 py-1 text-[9px] uppercase tracking-widest border rounded backdrop-blur-md flex items-center gap-2 ${isMouseMode ? 'border-blue-500/50 text-blue-400 bg-blue-950/20' : 'border-teal-500/50 text-teal-400 bg-teal-950/20'}`}>
          <i className={`fas ${isMouseMode ? 'fa-mouse-pointer' : 'fa-hand-paper'} text-[8px]`}></i>
          {isMouseMode ? '灵识感应' : '手势追踪'}
        </div>
      </div>

      {/* State Indicator */}
      <div className={`border-r-4 p-4 bg-black/70 backdrop-blur-xl mb-4 transition-all duration-500 text-right ${getStateColor()}`}>
        <div className="text-[10px] uppercase tracking-[0.3em] opacity-60 mb-1 font-bold">
          {isShowcase ? 'SWORD_INSPECTION' : 'ARRAY_PHASE'}
        </div>
        <div className="text-3xl font-black italic tracking-tighter flex items-center justify-end gap-3">
          {isShowcase ? '单剑法宝' : 
           state === ArrayState.GREAT_GENG ? '大庚剑阵' : 
           state === ArrayState.ATTACK ? '青元剑芒' :
           state === ArrayState.DEFENSE ? '剑盾护身' : '青竹温养'}
          <div className={`w-3 h-3 rounded-full animate-pulse ${
            isShowcase ? 'bg-purple-400' :
            state === ArrayState.GREAT_GENG ? 'bg-yellow-400' :
            state === ArrayState.ATTACK ? 'bg-red-400' :
            state === ArrayState.DEFENSE ? 'bg-blue-400' : 'bg-teal-400'
          }`} />
        </div>
      </div>

      {/* Insight Panel */}
      <div className="border border-white/5 p-5 bg-black/50 backdrop-blur-md rounded-bl-3xl shadow-inner">
        <div className="flex items-center gap-2 mb-3 border-b border-white/10 pb-2">
          <i className="fas fa-scroll text-teal-500/50 text-xs"></i>
          <span className="text-[10px] text-teal-500 uppercase font-bold tracking-[0.2em]">
            {loading ? '识海通灵中...' : '剑灵传音'}
          </span>
        </div>
        <div className={`text-sm italic font-serif leading-relaxed transition-all duration-700 min-h-[3.5rem] ${loading ? 'opacity-30 blur-[1px]' : 'opacity-100'}`}>
          「 {insight} 」
        </div>
      </div>

      {/* Real-time Metrics */}
      <div className="mt-4 grid grid-cols-2 gap-3 opacity-90">
        <div className="bg-slate-900/40 border-t border-teal-500/30 p-3">
          <div className="text-[8px] uppercase text-teal-400/60 mb-1">灵气活跃度</div>
          <div className="text-xl font-mono text-teal-300">{(Math.random() * 20 + 980).toFixed(1)}<span className="text-[10px] ml-1">Hz</span></div>
        </div>
        <div className="bg-slate-900/40 border-t border-yellow-500/30 p-3">
          <div className="text-[8px] uppercase text-yellow-400/60 mb-1">材质精细度</div>
          <div className="text-xl font-mono text-yellow-300">{isShowcase ? 'HI-RES' : 'OPTIMIZED'}</div>
        </div>
      </div>
    </div>
  );
};

export default HUD;
