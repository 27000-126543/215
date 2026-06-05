
import { useState, useRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, GizmoHelper, GizmoViewport } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowLeft, Layers, Zap, Box, Play, Pause, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ParticleType, ParticleTypeLabels } from '../../shared';

function DeviceLayer({ position, size, color, opacity = 0.7 }: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  opacity?: number;
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={opacity}
        metalness={0.3}
        roughness={0.5}
      />
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(...size)]} />
        <lineBasicMaterial color="#06b6d4" opacity={0.8} transparent />
      </lineSegments>
    </mesh>
  );
}

function SensitiveNode({ position, color = '#ef4444', isAlert = false }: {
  position: [number, number, number];
  color?: string;
  isAlert?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current && isAlert) {
      meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 4) * 0.2);
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.15, 16, 16]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={isAlert ? 1 : 0.3}
      />
    </mesh>
  );
}

function ParticleTrack({ points, color = '#22d3ee' }: {
  points: [number, number, number][];
  color?: string;
}) {
  const linePoints = useMemo(() => {
    const positions = new Float32Array(points.length * 3);
    points.forEach((p, i) => {
      positions[i * 3] = p[0];
      positions[i * 3 + 1] = p[1];
      positions[i * 3 + 2] = p[2];
    });
    return positions;
  }, [points]);

  return (
    <line>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={points.length}
          array={linePoints}
          itemSize={3}
        />
      </bufferGeometry>
      <lineBasicMaterial color={color} linewidth={2} />
    </line>
  );
}

function EnergyDeposition({ position, energy, maxEnergy }: {
  position: [number, number, number];
  energy: number;
  maxEnergy: number;
}) {
  const intensity = energy / maxEnergy;
  const size = 0.05 + intensity * 0.15;
  
  const color = useMemo(() => {
    if (intensity > 0.7) return '#ef4444';
    if (intensity > 0.4) return '#f97316';
    return '#eab308';
  }, [intensity]);

  return (
    <mesh position={position}>
      <sphereGeometry args={[size, 8, 8]} />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={0.6 + intensity * 0.4}
        emissive={color}
        emissiveIntensity={intensity * 0.5}
      />
    </mesh>
  );
}

function Scene({ showTracks, showDepositions, showNodes, simulationData }: {
  showTracks: boolean;
  showDepositions: boolean;
  showNodes: boolean;
  simulationData: any;
}) {
  const layers = [
    { name: '钝化层', size: [4, 0.1, 4], position: [0, 1.5, 0], color: '#94a3b8' },
    { name: '金属层', size: [4, 0.2, 4], position: [0, 1.2, 0], color: '#64748b' },
    { name: '介质层', size: [4, 0.3, 4], position: [0, 0.8, 0], color: '#a78bfa' },
    { name: '有源层', size: [4, 0.5, 4], position: [0, 0.3, 0], color: '#22c55e' },
    { name: '衬底层', size: [4, 0.8, 4], position: [0, -0.45, 0], color: '#3b82f6' },
  ];

  const tracks = useMemo(() => {
    if (!simulationData?.tracks) {
      return Array.from({ length: 8 }, (_, i) => {
        const startX = (Math.random() - 0.5) * 6;
        const startZ = (Math.random() - 0.5) * 6;
        const points: [number, number, number][] = [];
        let x = startX, y = 3, z = startZ;
        
        for (let j = 0; j < 15; j++) {
          points.push([x, y, z]);
          x += (Math.random() - 0.5) * 0.3;
          y -= 0.3 + Math.random() * 0.2;
          z += (Math.random() - 0.5) * 0.3;
          if (y < -1) break;
        }
        return { points, color: ['#22d3ee', '#a78bfa', '#34d399', '#f472b6'][i % 4] };
      });
    }
    return simulationData.tracks;
  }, [simulationData]);

  const depositions = useMemo(() => {
    if (!simulationData?.depositions) {
      return Array.from({ length: 50 }, () => ({
        position: [
          (Math.random() - 0.5) * 3.5,
          -0.5 + Math.random() * 2,
          (Math.random() - 0.5) * 3.5
        ] as [number, number, number],
        energy: Math.random() * 100
      }));
    }
    return simulationData.depositions;
  }, [simulationData]);

  const maxEnergy = Math.max(...depositions.map(d => d.energy), 100);

  const sensitiveNodes = useMemo(() => {
    if (!simulationData?.nodes) {
      return [
        { position: [-1, 0.3, -1] as [number, number, number], isAlert: false },
        { position: [1, 0.3, -1] as [number, number, number], isAlert: true },
        { position: [-1, 0.3, 1] as [number, number, number], isAlert: false },
        { position: [1, 0.3, 1] as [number, number, number], isAlert: false },
        { position: [0, 0.3, 0] as [number, number, number], isAlert: true },
      ];
    }
    return simulationData.nodes;
  }, [simulationData]);

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <directionalLight position={[-5, 3, -5]} intensity={0.4} />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#06b6d4" />

      <Grid
        args={[10, 10]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#334155"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#475569"
        fadeDistance={30}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid
      />

      {layers.map((layer, i) => (
        <DeviceLayer
          key={i}
          position={layer.position}
          size={layer.size as [number, number, number]}
          color={layer.color}
        />
      ))}

      {showNodes && sensitiveNodes.map((node, i) => (
        <SensitiveNode
          key={i}
          position={node.position}
          isAlert={node.isAlert}
        />
      ))}

      {showTracks && tracks.map((track, i) => (
        <ParticleTrack key={i} points={track.points} color={track.color} />
      ))}

      {showDepositions && depositions.map((dep, i) => (
        <EnergyDeposition
          key={i}
          position={dep.position}
          energy={dep.energy}
          maxEnergy={maxEnergy}
        />
      ))}
    </>
  );
}

export default function Visualization() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [showTracks, setShowTracks] = useState(true);
  const [showDepositions, setShowDepositions] = useState(true);
  const [showNodes, setShowNodes] = useState(true);
  const [isAnimating, setIsAnimating] = useState(true);
  const [selectedTask, setSelectedTask] = useState<string>(taskId || '');
  const [simulationData, setSimulationData] = useState<any>(null);

  const tasks = [
    { id: '1', name: 'SRAM_65nm_抗辐射评估' },
    { id: '2', name: 'MCU_28nm_重离子测试' },
    { id: '3', name: 'FPGA_16nm_质子辐照' },
  ];

  return (
    <div className="h-[calc(100vh-73px)] flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(taskId ? `/tasks/${taskId}` : '/tasks')}
            className="p-2 rounded-lg glass-panel hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-300" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">三维可视化</h1>
            <p className="text-gray-400 text-sm">粒子径迹与能量沉积分布</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <select
            value={selectedTask}
            onChange={(e) => setSelectedTask(e.target.value)}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50"
          >
            <option value="" className="bg-gray-900">选择模拟任务</option>
            {tasks.map(task => (
              <option key={task.id} value={task.id} className="bg-gray-900">
                {task.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => setIsAnimating(!isAnimating)}
            className="p-2 rounded-lg glass-panel hover:bg-white/10 transition-colors"
            title={isAnimating ? '暂停动画' : '播放动画'}
          >
            {isAnimating ? (
              <Pause className="w-5 h-5 text-gray-300" />
            ) : (
              <Play className="w-5 h-5 text-gray-300" />
            )}
          </button>

          <button
            onClick={() => setSimulationData(null)}
            className="p-2 rounded-lg glass-panel hover:bg-white/10 transition-colors"
            title="刷新数据"
          >
            <RefreshCw className="w-5 h-5 text-gray-300" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-64 p-4 border-r border-white/10 space-y-4 overflow-y-auto">
          <div className="glass-panel rounded-lg p-4">
            <h3 className="text-white font-medium mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              显示控制
            </h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTracks}
                  onChange={(e) => setShowTracks(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-white/5 text-cyan-500 focus:ring-cyan-500/50"
                />
                <span className="text-gray-300 text-sm flex items-center gap-2">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  粒子径迹
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showDepositions}
                  onChange={(e) => setShowDepositions(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-white/5 text-cyan-500 focus:ring-cyan-500/50"
                />
                <span className="text-gray-300 text-sm flex items-center gap-2">
                  <Box className="w-4 h-4 text-orange-400" />
                  能量沉积
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showNodes}
                  onChange={(e) => setShowNodes(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-white/5 text-cyan-500 focus:ring-cyan-500/50"
                />
                <span className="text-gray-300 text-sm flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-red-500" />
                  敏感节点
                </span>
              </label>
            </div>
          </div>

          <div className="glass-panel rounded-lg p-4">
            <h3 className="text-white font-medium mb-3">图例</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-slate-400 rounded" />
                <span className="text-gray-300">钝化层</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-slate-500 rounded" />
                <span className="text-gray-300">金属层</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-violet-400 rounded" />
                <span className="text-gray-300">介质层</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded" />
                <span className="text-gray-300">有源层</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-500 rounded" />
                <span className="text-gray-300">衬底层</span>
              </div>
              <div className="border-t border-white/10 my-2 pt-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-gray-300">告警节点</span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-lg p-4">
            <h3 className="text-white font-medium mb-3">模拟信息</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">粒子类型</span>
                <span className="text-white">{ParticleTypeLabels[ParticleType.HEAVY_ION]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">粒子数量</span>
                <span className="text-white">1,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">沉积事件</span>
                <span className="text-white">{50}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">告警节点</span>
                <span className="text-red-400">2</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 relative">
          <Canvas shadows dpr={[1, 2]}>
            <PerspectiveCamera makeDefault position={[6, 4, 6]} fov={50} />
            <OrbitControls
              enableDamping
              dampingFactor={0.05}
              minDistance={3}
              maxDistance={20}
            />
            <Scene
              showTracks={showTracks}
              showDepositions={showDepositions}
              showNodes={showNodes}
              simulationData={simulationData}
            />
            <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
              <GizmoViewport axisColors={['#ef4444', '#22c55e', '#3b82f6']} labelColor="white" />
            </GizmoHelper>
          </Canvas>

          <div className="absolute bottom-4 left-4 glass-panel rounded-lg px-4 py-2">
            <p className="text-gray-400 text-xs">
              鼠标左键：旋转 · 右键：平移 · 滚轮：缩放
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
