
import { v4 as uuidv4 } from 'uuid';
import { 
  TaskStatus, 
  ParticleType, 
  AlertLevel,
  SimulationTask, 
  DeviceLayer, 
  SensitiveNode,
  ParticleTrack,
  EnergyDeposition,
  Alert,
  RadiationParams,
  DeviceInfo
} from '../../shared';

const PHYSICAL_CONSTANTS = {
  electronDensity: {
    'Silicon': 7e23,
    'Silicon Dioxide': 2.2e23,
    'Aluminum': 1.8e24,
    'Copper': 8.5e23,
    'Polysilicon': 7e23
  },
  meanExcitationPotential: {
    'Silicon': 173,
    'Silicon Dioxide': 144,
    'Aluminum': 166,
    'Copper': 322,
    'Polysilicon': 173
  },
  radiationLength: {
    'Silicon': 9.37,
    'Silicon Dioxide': 12.3,
    'Aluminum': 8.9,
    'Copper': 1.43,
    'Polysilicon': 9.37
  },
  particleMass: {
    [ParticleType.PROTON]: 938.27,
    [ParticleType.NEUTRON]: 939.57,
    [ParticleType.ALPHA]: 3727.38,
    [ParticleType.HEAVY_ION]: 22300,
    [ParticleType.ELECTRON]: 0.511,
    [ParticleType.GAMMA]: 0
  },
  particleCharge: {
    [ParticleType.PROTON]: 1,
    [ParticleType.NEUTRON]: 0,
    [ParticleType.ALPHA]: 2,
    [ParticleType.HEAVY_ION]: 10,
    [ParticleType.ELECTRON]: -1,
    [ParticleType.GAMMA]: 0
  }
};

function betheBlochStoppingPower(
  particleType: ParticleType,
  kineticEnergy: number,
  material: string
): number {
  const m0 = PHYSICAL_CONSTANTS.particleMass[particleType];
  const z = Math.abs(PHYSICAL_CONSTANTS.particleCharge[particleType]);
  const Z = PHYSICAL_CONSTANTS.electronDensity[material] || 7e23;
  const I = PHYSICAL_CONSTANTS.meanExcitationPotential[material] || 173;
  
  if (kineticEnergy <= 0 || z === 0) return 0;
  
  const gamma = 1 + kineticEnergy / m0;
  const beta = Math.sqrt(1 - 1 / (gamma * gamma));
  const beta2 = beta * beta;
  const gamma2 = gamma * gamma;
  
  const Tmax = (2 * 0.511 * beta2 * gamma2) / 
    (1 + 2 * gamma * 0.511 / m0 + Math.pow(0.511 / m0, 2));
  
  const dEdx = 0.307075 * z * z * Z / beta2 * 
    (0.5 * Math.log(2 * 0.511 * beta2 * gamma2 * Tmax / (I * I)) - beta2);
  
  return Math.max(0.01, dEdx);
}

function calculateCSDARange(
  particleType: ParticleType,
  initialEnergy: number,
  material: string
): number {
  let energy = initialEnergy;
  let range = 0;
  const step = 0.01;
  
  while (energy > 0.1 && range < 1000) {
    const dEdx = betheBlochStoppingPower(particleType, energy, material);
    if (dEdx <= 0) break;
    const dx = step / dEdx;
    range += dx;
    energy -= step;
  }
  
  return range;
}

function sampleParticleEnergy(
  energySpectrum: { min: number; max: number; unit: string }[]
): number {
  if (!energySpectrum || energySpectrum.length === 0) {
    return 100;
  }
  
  const spectrum = energySpectrum[0];
  const min = spectrum.min || 10;
  const max = spectrum.max || 200;
  
  const u = Math.random();
  return min + (max - min) * Math.pow(u, 0.5);
}

function gaussianRandom(mean: number, std: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z * std;
}

export function generateMockDeviceLayers(taskId: string): DeviceLayer[] {
  const materials = ['Silicon', 'Silicon Dioxide', 'Aluminum', 'Copper', 'Polysilicon'];
  const layerNames = ['钝化层', '金属层', '介质层', '有源层', '衬底层'];
  const layers: DeviceLayer[] = [];

  for (let i = 0; i < 5; i++) {
    layers.push({
      id: uuidv4(),
      name: `${layerNames[i]} - ${materials[i]}`,
      material: materials[i],
      thickness: [0.5, 1.0, 0.8, 2.0, 300][i],
      orderIndex: i,
      geometry: {
        type: 'box',
        dimensions: {
          width: 120,
          height: 120,
          depth: [0.5, 1.0, 0.8, 2.0, 300][i]
        }
      }
    });
  }

  return layers;
}

export function generateMockSensitiveNodes(taskId: string): SensitiveNode[] {
  const nodes: SensitiveNode[] = [];
  const nodeNames = ['N1 - 反相器输入', 'N2 - SRAM存储单元A', 'N3 - 触发器时钟', 'N4 - 灵敏放大器', 'N5 - 输出缓冲器'];

  const positions = [
    { x: 30, y: 30, z: 2.5 },
    { x: 60, y: 30, z: 2.8 },
    { x: 30, y: 60, z: 2.2 },
    { x: 60, y: 60, z: 3.0 },
    { x: 90, y: 45, z: 2.0 }
  ];

  for (let i = 0; i < 5; i++) {
    nodes.push({
      id: uuidv4(),
      name: nodeNames[i],
      position: positions[i],
      thresholdCharge: 0.8 + i * 0.2
    });
  }

  return nodes;
}

export function generateMockParticleTracks(count: number = 50): ParticleTrack[] {
  const params: RadiationParams = {
    particleType: ParticleType.HEAVY_ION,
    energySpectrum: [{ min: 10, max: 200, unit: 'MeV' }],
    flux: 1e6,
    fluence: 1e10,
    exposureTime: 3600
  };
  const layers = generateMockDeviceLayers('temp');
  const { tracks } = generateParticleTracks(count, params, layers);
  return tracks;
}

export function generateMockEnergyDepositions(count: number = 200): EnergyDeposition[] {
  const params: RadiationParams = {
    particleType: ParticleType.HEAVY_ION,
    energySpectrum: [{ min: 10, max: 200, unit: 'MeV' }],
    flux: 1e6,
    fluence: 1e10,
    exposureTime: 3600
  };
  const layers = generateMockDeviceLayers('temp');
  const { depositions } = generateParticleTracks(Math.ceil(count / 5), params, layers);
  return depositions.slice(0, count);
}

export function generateParticleTracks(
  count: number,
  radiationParams: RadiationParams,
  layers: DeviceLayer[]
): { tracks: ParticleTrack[]; depositions: EnergyDeposition[] } {
  const tracks: ParticleTrack[] = [];
  const depositions: EnergyDeposition[] = [];
  
  for (let i = 0; i < count; i++) {
    const particleType = radiationParams.particleType;
    const initialEnergy = sampleParticleEnergy(radiationParams.energySpectrum);
    
    const startX = 10 + Math.random() * 100;
    const startY = 10 + Math.random() * 100;
    const startZ = 15;
    
    const positions = [{ x: startX, y: startY, z: startZ }];
    const energyLoss: number[] = [];
    
    let currentZ = startZ;
    let currentX = startX;
    let currentY = startY;
    let energy = initialEnergy;
    
    let currentLayerIndex = 0;
    let cumulativeThickness = 0;
    
    while (currentZ > 0 && energy > 0.5) {
      let currentMaterial = 'Silicon';
      let accumulatedZ = 0;
      
      for (let li = layers.length - 1; li >= 0; li--) {
        accumulatedZ += layers[li].thickness;
        if (currentZ <= accumulatedZ) {
          currentMaterial = layers[li].material;
          currentLayerIndex = li;
          break;
        }
      }
      
      const dEdx = betheBlochStoppingPower(particleType, energy, currentMaterial);
      const stepSize = 0.2;
      const energyLossStep = dEdx * stepSize;
      
      if (energyLossStep >= energy) {
        energyLoss.push(energy);
        energy = 0;
      } else {
        energyLoss.push(energyLossStep);
        energy -= energyLossStep;
      }
      
      const scatteringAngle = gaussianRandom(0, 0.05 * PHYSICAL_CONSTANTS.particleCharge[particleType]);
      const phi = Math.random() * 2 * Math.PI;
      
      currentZ -= stepSize * Math.cos(scatteringAngle);
      currentX += stepSize * Math.sin(scatteringAngle) * Math.cos(phi);
      currentY += stepSize * Math.sin(scatteringAngle) * Math.sin(phi);
      
      positions.push({ 
        x: Math.max(0, Math.min(120, currentX)), 
        y: Math.max(0, Math.min(120, currentY)), 
        z: Math.max(0, currentZ) 
      });
      
      if (energyLossStep > 0.1) {
        depositions.push({
          id: uuidv4(),
          position: { 
            x: currentX, 
            y: currentY, 
            z: Math.max(0, currentZ) 
          },
          energy: energyLossStep,
          particleId: `particle_${i}`
        });
      }
    }
    
    tracks.push({
      id: uuidv4(),
      particleType,
      initialEnergy,
      positions,
      energyLoss
    });
  }
  
  return { tracks, depositions };
}

export function calculateSEUErrorRate(
  depositions: EnergyDeposition[],
  sensitiveNodes: SensitiveNode[],
  flux: number,
  fluence: number
): number {
  const criticalCharge = 0.1;
  const collectionEfficiency = 0.3;
  
  let seuCount = 0;
  
  for (const node of sensitiveNodes) {
    for (const dep of depositions) {
      const dx = dep.position.x - node.position.x;
      const dy = dep.position.y - node.position.y;
      const dz = dep.position.z - node.position.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      
      const collectionRadius = 1.5;
      if (distance < collectionRadius) {
        const collectedCharge = dep.energy * collectionEfficiency * 
          Math.exp(-distance / collectionRadius);
        
        if (collectedCharge > node.thresholdCharge * criticalCharge) {
          seuCount++;
          break;
        }
      }
    }
  }
  
  const baseErrorRate = (seuCount / Math.max(1, sensitiveNodes.length)) / 
    Math.max(1, depositions.length) * 1e-6;
  
  const fluxFactor = Math.log10(flux + 1) / 6;
  const fluenceFactor = Math.log10(fluence + 1) / 10;
  
  return baseErrorRate * (1 + fluxFactor + fluenceFactor) * 10;
}

export function runMonteCarloSimulation(
  taskId: string,
  onProgress?: (progress: number) => void,
  radiationParams?: RadiationParams,
  deviceInfo?: DeviceInfo,
  layers?: DeviceLayer[],
  sensitiveNodes?: SensitiveNode[]
): Promise<{
  tracks: ParticleTrack[];
  depositions: EnergyDeposition[];
  errorRate: number;
}> {
  return new Promise((resolve) => {
    const particleCount = Math.floor(
      (radiationParams?.fluence || 1e10) / 1e8
    );
    const actualCount = Math.min(200, Math.max(50, particleCount));
    
    const actualLayers = layers || deviceInfo?.layers || generateMockDeviceLayers(taskId);
    const actualNodes = sensitiveNodes || deviceInfo?.sensitiveNodes || generateMockSensitiveNodes(taskId);
    const actualRadParams = radiationParams || {
      particleType: ParticleType.HEAVY_ION,
      energySpectrum: [{ min: 10, max: 200, unit: 'MeV' }],
      flux: 1e6,
      fluence: 1e10,
      exposureTime: 3600
    };
    
    let progress = 0;
    const totalSteps = 10;
    const interval = setInterval(() => {
      progress += 100 / totalSteps;
      if (onProgress) onProgress(Math.min(99, progress));
      
      if (progress >= 100) {
        clearInterval(interval);
        
        const { tracks, depositions } = generateParticleTracks(
          actualCount,
          actualRadParams,
          actualLayers
        );
        
        const errorRate = calculateSEUErrorRate(
          depositions,
          actualNodes,
          actualRadParams.flux,
          actualRadParams.fluence
        );
        
        onProgress && onProgress(100);
        resolve({ tracks, depositions, errorRate });
      }
    }, 150);
  });
}

export function generateMockAlerts(taskId: string, nodes: SensitiveNode[]): Alert[] {
  const alerts: Alert[] = [];
  const levels = [AlertLevel.WARNING, AlertLevel.DANGER, AlertLevel.CRITICAL];
  const messages = [
    '电荷收集量超过预警阈值',
    '敏感节点可能发生单粒子翻转',
    '闩锁风险增加，需要立即复核'
  ];

  for (let i = 0; i < 2; i++) {
    const node = nodes[Math.floor(Math.random() * nodes.length)];
    alerts.push({
      id: uuidv4(),
      taskId,
      nodeId: node.id,
      nodeName: node.name,
      level: levels[Math.floor(Math.random() * levels.length)],
      message: `${node.name}: ${messages[Math.floor(Math.random() * messages.length)]}`,
      timestamp: new Date(Date.now() - Math.random() * 3600000),
      acknowledged: Math.random() > 0.5
    });
  }

  return alerts;
}

export function generateMockTasks(count: number = 10): SimulationTask[] {
  const tasks: SimulationTask[] = [];
  const statuses = Object.values(TaskStatus);
  const deviceTypes = ['CMOS-Inverter', 'SRAM-6T', 'Flip-Flop-D', 'Op-Amp', 'ADC-12bit'];
  const creatorNames = ['张设计', '李辐射', '王工程师', '赵设计'];

  for (let i = 0; i < count; i++) {
    const id = uuidv4();
    const layers = generateMockDeviceLayers(id);
    const nodes = generateMockSensitiveNodes(id);
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    tasks.push({
      id,
      name: `${deviceTypes[i % deviceTypes.length]} - 辐射效应测试 ${i + 1}`,
      description: `针对 ${deviceTypes[i % deviceTypes.length]} 的空间辐射单粒子效应模拟与加固优化`,
      status,
      createdBy: uuidv4(),
      creatorName: creatorNames[i % creatorNames.length],
      iterations: Math.floor(Math.random() * 5),
      currentIteration: 0,
      targetErrorRate: 0.001,
      errorRate: Math.random() * 0.01,
      deviceInfo: {
        name: deviceTypes[i % deviceTypes.length],
        type: deviceTypes[i % deviceTypes.length],
        technologyNode: 65,
        layers,
        sensitiveNodes: nodes
      },
      radiationParams: {
        particleType: ParticleType.HEAVY_ION,
        energySpectrum: [{ min: 10, max: 200, unit: 'MeV' }],
        flux: 1e6,
        fluence: 1e10,
        exposureTime: 3600
      },
      hardeningHistory: [],
      statusHistory: [
        {
          id: uuidv4(),
          status: TaskStatus.PENDING_SUBMISSION,
          timestamp: new Date(Date.now() - 86400000 * (i + 1)),
          operator: creatorNames[i % creatorNames.length],
          remark: '任务创建'
        }
      ],
      createdAt: new Date(Date.now() - 86400000 * (i + 1)),
      updatedAt: new Date(Date.now() - 3600000 * i)
    });
  }

  return tasks;
}

