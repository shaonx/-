
import React, { useRef, useEffect, useState } from 'react';
import * as mpHands from '@mediapipe/hands';
import * as mpCamera from '@mediapipe/camera_utils';
import { HandData } from '../types';

interface HandTrackerProps {
  onHandUpdate: (data: HandData | null) => void;
  onError: (error: string) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onHandUpdate, onError }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  useEffect(() => {
    let camera: any = null;
    let hands: any = null;

    const initTracker = async () => {
      try {
        // 1. Check for camera devices first
        const devices = await navigator.mediaDevices.enumerateDevices();
        const hasVideoInput = devices.some(device => device.kind === 'videoinput');
        
        if (!hasVideoInput) {
          throw new Error("未检测到摄像头设备");
        }

        const HandsConstructor = (mpHands as any).Hands || (mpHands as any).default?.Hands || (mpHands as any).default;
        const CameraConstructor = (mpCamera as any).Camera || (mpCamera as any).default?.Camera || (mpCamera as any).default;

        if (!HandsConstructor || !CameraConstructor) {
          throw new Error("手势识别库加载失败");
        }

        hands = new HandsConstructor({
          locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6,
        });

        hands.onResults((results: any) => {
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            const thumbTip = landmarks[4];
            const pinkyTip = landmarks[20];
            const indexTip = landmarks[8];
            
            const distance = Math.sqrt(
              Math.pow(thumbTip.x - pinkyTip.x, 2) + 
              Math.pow(thumbTip.y - pinkyTip.y, 2)
            );
            
            const pinchDistance = Math.sqrt(
              Math.pow(thumbTip.x - indexTip.x, 2) + 
              Math.pow(thumbTip.y - indexTip.y, 2)
            );

            onHandUpdate({
              landmarks,
              isPinching: pinchDistance < 0.05,
              isFist: distance < 0.12,
              isOpen: distance > 0.25,
              isTwoHands: results.multiHandLandmarks.length > 1,
              pointerPos: { x: landmarks[9].x, y: landmarks[9].y } 
            });
          } else {
            onHandUpdate(null);
          }
        });

        if (videoRef.current) {
          camera = new CameraConstructor(videoRef.current, {
            onFrame: async () => {
              if (videoRef.current) await hands.send({ image: videoRef.current });
            },
            width: 640, // Use more standard resolution
            height: 480,
          });
          
          await camera.start();
          setCameraActive(true);
        }
      } catch (err: any) {
        console.warn("HandTracker Init Error:", err.message);
        onError(err.message || "无法启动摄像头");
        setCameraActive(false);
      }
    };

    initTracker();

    return () => {
      if (camera) camera.stop();
      if (hands) hands.close();
    };
  }, [onHandUpdate, onError]);

  return (
    <div className="relative w-40 h-30 bg-black/80 flex flex-col items-center justify-center">
      <video ref={videoRef} className="hidden" playsInline />
      <div className={`text-[9px] p-1 font-mono uppercase tracking-tighter ${cameraActive ? 'text-teal-400' : 'text-red-500'}`}>
        {cameraActive ? '● 手势感应中' : '○ 摄像头未就绪'}
      </div>
      {cameraActive && (
        <div className="w-full h-24 opacity-30 bg-teal-900/20 flex items-center justify-center">
          <i className="fas fa-hand-sparkles text-teal-500 animate-pulse text-xl"></i>
        </div>
      )}
    </div>
  );
};

export default HandTracker;
