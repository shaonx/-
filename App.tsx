
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera } from '@react-three/drei';
import { ArrayState, HandData } from './types';
import SwordArray from './components/SwordArray';
import HandTracker from './components/HandTracker';
import HUD from './components/HUD';

const App: React.FC = () => {
  const [handData, setHandData] = useState<HandData | null>(null);
  const [arrayState, setArrayState] = useState<ArrayState>(ArrayState.IDLE);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [isMouseActive, setIsMouseActive] = useState(false);
  const [isShowcase, setIsShowcase] = useState(false); // 新增：单剑鉴赏模式

  // Determine state based on input source
  useEffect(() => {
    if (handData) {
      setIsMouseActive(false);
      if (handData.isTwoHands) setArrayState(ArrayState.GREAT_GENG);
      else if (handData.isFist) setArrayState(ArrayState.DEFENSE);
      else if (handData.isPinching) setArrayState(ArrayState.ATTACK);
      else setArrayState(ArrayState.IDLE);
    } else {
      if (!isMouseActive) {
        setArrayState(ArrayState.IDLE);
      }
    }
  }, [handData, isMouseActive]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!handData) {
      setIsMouseActive(true);
      setMousePos({
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight
      });
    }
  }, [handData]);

  const handleMouseDown = () => !handData && setArrayState(ArrayState.ATTACK);
  const handleMouseUp = () => !handData && setArrayState(ArrayState.IDLE);
  const handleKeyDown = (e: KeyboardEvent) => {
    if (handData) return;
    if (e.key === 'Shift') setArrayState(ArrayState.DEFENSE);
    if (e.key === 'Space') setArrayState(ArrayState.GREAT_GENG);
    if (e.key === 'v' || e.key === 'V') setIsShowcase(prev => !prev);
  };
  const handleKeyUp = () => !handData && setArrayState(ArrayState.IDLE);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handData]);

  const currentPointer = handData?.pointerPos || mousePos;

  return (
    <div 
      className="w-full h-screen bg-slate-950 relative cursor-crosshair select-none"
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      {/* 3D Scene */}
      <Canvas shadows gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, isShowcase ? 5 : 15]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={2.5} color="#4ade80" />
        <pointLight position={[-10, -10, -10]} intensity={1.5} color="#fbbf24" />
        
        <Stars radius={100} depth={50} count={6000} factor={4} saturation={0} fade speed={1.5} />
        
        {/* 将展示模式透传给 SwordArray */}
        <SwordArray 
          state={arrayState} 
          pointerPos={currentPointer} 
          showcase={isShowcase} 
        />
        
        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          minDistance={2} 
          maxDistance={30} 
          enableRotate={isShowcase || (!handData && arrayState === ArrayState.IDLE)}
        />
      </Canvas>

      {/* Control Status & Tracker */}
      <div className="absolute top-4 left-4 flex flex-col gap-2">
        <div className="border border-teal-500/30 rounded-lg overflow-hidden bg-black/50 backdrop-blur-md">
          <HandTracker onHandUpdate={setHandData} onError={setCameraError} />
        </div>
        {cameraError && (
          <div className="bg-red-900/20 border border-red-500/30 p-2 rounded text-[10px] text-red-400 font-mono max-w-[160px]">
            检测到异常: {cameraError}。已开启灵识感应。
          </div>
        )}
      </div>

      {/* Mode Switch Button */}
      <button 
        onClick={() => setIsShowcase(!isShowcase)}
        className={`absolute bottom-20 right-6 px-6 py-3 rounded-full border transition-all duration-300 backdrop-blur-md flex items-center gap-3 group ${
          isShowcase 
          ? 'border-yellow-500/50 bg-yellow-500/10 text-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.2)]' 
          : 'border-teal-500/50 bg-teal-500/10 text-teal-400'
        }`}
      >
        <i className={`fas ${isShowcase ? 'fa-th' : 'fa-eye'} group-hover:scale-110 transition-transform`}></i>
        <span className="text-xs font-bold tracking-[0.2em] uppercase">
          {isShowcase ? '切换至：大庚剑阵' : '切换至：灵剑鉴赏'}
        </span>
        <div className="text-[9px] opacity-50 font-mono border border-current px-1 rounded ml-1">V</div>
      </button>

      {/* User Interface */}
      <HUD state={arrayState} isMouseMode={!handData} isShowcase={isShowcase} />
      
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-teal-400/60 text-[10px] font-mono uppercase tracking-[0.3em] text-center bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm">
        {handData ? (
          "手势指令: 张开-温养 | 捏合-御剑 | 握拳-剑盾 | 双手-大庚剑阵"
        ) : (
          "灵识指令: 移动-跟随 | 左键-御剑 | Shift-剑盾 | 空格-大庚剑阵 | V-模式切换"
        )}
      </div>
    </div>
  );
};

export default App;
