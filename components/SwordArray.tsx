
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ArrayState } from '../types';

interface SwordArrayProps {
  state: ArrayState;
  pointerPos?: { x: number; y: number };
  showcase?: boolean;
}

const SWORD_COUNT = 72;

/**
 * 过程化生成：万年青竹纹理
 */
const createBambooTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, '#064e3b');
    grad.addColorStop(0.5, '#10b981');
    grad.addColorStop(1, '#064e3b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(4, 120, 87, 0.4)' : 'rgba(167, 243, 208, 0.15)';
      const x = Math.random() * 256;
      const w = Math.random() * 3 + 1;
      ctx.fillRect(x, 0, w, 512);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
};

/**
 * 过程化生成：庚金金属纹理
 */
const createGengMetalTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 300; i++) {
      ctx.strokeStyle = Math.random() > 0.8 ? '#fbbf24' : '#94a3b8';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      const startX = Math.random() * 512;
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX + (Math.random() - 0.5) * 50, 512);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
};

/**
 * 过程化生成：符文纹理
 */
const createRuneTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#022c22';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.font = '24px serif';
    const runes = "卍 𐔀 𐔁 𐔂 𐔃 𐔄 𐔅";
    for (let i = 0; i < 12; i++) {
      ctx.strokeText(runes[i % runes.length], i * 45 + 10, 75);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
};

const BambooSword = ({ index, state, isShowcase }: { index: number, state: ArrayState, isShowcase?: boolean }) => {
  const groupRef = useRef<THREE.Group>(null);
  const auraRef = useRef<THREE.Mesh>(null);
  const isGeng = state === ArrayState.GREAT_GENG;
  
  const textures = useMemo(() => ({
    bamboo: createBambooTexture(),
    metal: createGengMetalTexture(),
    rune: createRuneTexture()
  }), []);

  useFrame(({ clock }) => {
    if (auraRef.current) {
      const t = clock.getElapsedTime();
      const pulse = 0.1 + Math.sin(t * 5 + index * 0.2) * 0.05;
      (auraRef.current.material as THREE.MeshStandardMaterial).opacity = isGeng ? 0.6 : pulse;
      (auraRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = isGeng ? 8 : 1.2;
    }
  });

  const coreColor = isGeng ? "#ffffff" : "#10b981";
  const glowColor = isGeng ? "#fbbf24" : "#059669";
  const metalColor = isGeng ? "#ffffff" : "#e2e8f0";
  const scale = isShowcase ? 2.5 : 1.0;

  // 坐标系统核心参数
  const bladeTop = 0.975; // 0.35 + (1.25 / 2)
  const tipHeight = 0.3;
  const coreLength = 1.55; // 增加长度以贯穿剑身并延伸到剑尖顶点

  return (
    <group ref={groupRef} scale={scale}>
      {/* 1. 庚金外刃 (主体) */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[0.2, 1.25, 0.02]} />
        <meshStandardMaterial 
          color={metalColor} 
          map={textures.metal}
          metalness={1} 
          roughness={0.1}
          envMapIntensity={2}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* 2. 万年青竹芯 (改为矩形绿条，延伸至剑尖顶点) */}
      <mesh position={[0, 0.48, 0.001]}> {/* 稍微向前偏移0.001以防Z-fighting */}
        <boxGeometry args={[0.07, coreLength, 0.022]} /> 
        <meshStandardMaterial 
          map={textures.bamboo}
          color={coreColor} 
          emissive={glowColor}
          emissiveIntensity={isGeng ? 6 : 2}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* 3. 剑气虚影 */}
      <mesh ref={auraRef} position={[0, 0.35, 0]}>
        <boxGeometry args={[0.22, 1.28, 0.04]} />
        <meshStandardMaterial 
          color={isGeng ? "#fbbf24" : "#6ee7b7"}
          emissive={isGeng ? "#fbbf24" : "#10b981"}
          emissiveIntensity={1}
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 4. 符文剑格 */}
      <group position={[0, -0.28, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.08, 32]} />
          <meshStandardMaterial 
            map={textures.rune}
            emissive={isGeng ? "#fbbf24" : "#10b981"}
            emissiveIntensity={isGeng ? 4 : 1}
            metalness={0.9}
          />
        </mesh>
      </group>

      {/* 5. 剑柄 */}
      <group position={[0, -0.6, 0]}>
        <mesh>
          <cylinderGeometry args={[0.035, 0.03, 0.55, 16]} />
          <meshStandardMaterial color="#02160d" />
        </mesh>
      </group>

      {/* 6. 剑首灵石 */}
      <mesh position={[0, -0.9, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial 
          color={coreColor} 
          emissive={glowColor}
          emissiveIntensity={isGeng ? 12 : 3}
        />
      </mesh>

      {/* 7. 剑尖 (颜色与材质完全同步剑身庚金部分) */}
      <group 
        position={[0, bladeTop + tipHeight/2 - 0.005, 0]} 
        scale={[1, 1, 0.1]} 
      >
        <mesh rotation={[0, Math.PI / 4 + (Math.PI / 12), 0]}> 
          <coneGeometry args={[0.1414, tipHeight, 4]} />
          <meshStandardMaterial 
            color={metalColor} 
            map={textures.metal}
            metalness={1}
            roughness={0.1}
            envMapIntensity={2}
            transparent
            opacity={0.9} // 保持与剑身一致的透明度
          />
        </mesh>
      </group>
      
      {isGeng && <pointLight intensity={6} distance={3} color="#fbbf24" position={[0, 0.5, 0]} />}
    </group>
  );
};

const SwordArray: React.FC<SwordArrayProps> = ({ state, pointerPos, showcase }) => {
  const swordsRef = useRef<THREE.Group>(null);

  useFrame((stateContext) => {
    if (!swordsRef.current) return;
    const time = stateContext.clock.getElapsedTime();
    const targetX = pointerPos ? (pointerPos.x - 0.5) * 24 : 0;
    const targetY = pointerPos ? -(pointerPos.y - 0.5) * 18 : 0;
    const targetVec = new THREE.Vector3(targetX, targetY, 0);

    swordsRef.current.children.forEach((sword, i) => {
      if (showcase) {
        if (i === 0) {
          sword.visible = true;
          sword.position.lerp(new THREE.Vector3(0, 0, 0), 0.1);
          const targetRot = new THREE.Euler(
            (pointerPos?.y - 0.5) * 0.5 || 0,
            time * 0.5 + (pointerPos?.x - 0.5) * 1.5 || 0,
            0
          );
          sword.rotation.x = THREE.MathUtils.lerp(sword.rotation.x, targetRot.x, 0.1);
          sword.rotation.y = THREE.MathUtils.lerp(sword.rotation.y, targetRot.y, 0.1);
          sword.rotation.z = THREE.MathUtils.lerp(sword.rotation.z, targetRot.z, 0.1);
        } else {
          sword.visible = false;
        }
        return;
      }

      sword.visible = true;
      let tx = 0, ty = 0, tz = 0;
      switch (state) {
        case ArrayState.IDLE:
          const angle = (i / SWORD_COUNT) * Math.PI * 2 + time * 0.12;
          const radius = 8.0 + Math.sin(time * 0.4 + i * 0.15) * 1.0;
          tx = Math.cos(angle) * radius;
          ty = Math.sin(angle) * radius + Math.sin(time * 0.3) * 2;
          tz = Math.cos(angle * 0.4) * 6;
          sword.lookAt(0, 0, 0);
          sword.rotateX(Math.PI / 2);
          break;
        case ArrayState.ATTACK:
          const attackAngle = (i / SWORD_COUNT) * Math.PI * 2;
          const orbitRadius = 1.8 + Math.sin(time * 5 + i) * 1.5;
          tx = targetVec.x + Math.cos(attackAngle + time * 7) * orbitRadius;
          ty = targetVec.y + Math.sin(attackAngle + time * 7) * orbitRadius;
          tz = targetVec.z + Math.cos(time * 10 + i) * 2.5;
          sword.lookAt(targetVec);
          sword.rotateX(Math.PI / 2);
          break;
        case ArrayState.DEFENSE:
          const phi = Math.acos(-1 + (2 * i) / SWORD_COUNT);
          const theta = Math.sqrt(SWORD_COUNT * Math.PI) * phi;
          const defRadius = 6.0 + Math.sin(time * 18 + i) * 0.25;
          tx = defRadius * Math.sin(phi) * Math.cos(theta + time * 2.5);
          ty = defRadius * Math.sin(phi) * Math.sin(theta + time * 2.5);
          tz = defRadius * Math.cos(phi);
          sword.position.set(tx, ty, tz);
          sword.lookAt(0, 0, 0);
          sword.rotateX(Math.PI / 2);
          break;
        case ArrayState.GREAT_GENG:
          const cols = 9;
          const gx = (i % cols) - 4;
          const gy = Math.floor(i / cols) - 4;
          tx = gx * 3.5;
          ty = gy * 3.5;
          tz = Math.sin(time * 6 + gx * 0.6 + gy * 0.6) * 2.5;
          sword.rotation.set(0, 0, time * 2 + i * 0.08);
          break;
      }
      sword.position.lerp(new THREE.Vector3(tx, ty, tz), 0.18);
    });
  });

  return (
    <group ref={swordsRef}>
      {Array.from({ length: SWORD_COUNT }).map((_, i) => (
        <group key={i}>
          <BambooSword index={i} state={state} isShowcase={showcase} />
        </group>
      ))}
    </group>
  );
};

export default SwordArray;
