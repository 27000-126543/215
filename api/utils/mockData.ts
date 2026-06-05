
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
  Alert
} from '../../shared';

export function generateMockDeviceLayers(taskId: string): DeviceLayer[] {
  const materials = ['Silicon', 'Silicon Dioxide', 'Aluminum', 'Copper', 'Polysilicon'];
  const layers: DeviceLayer[] = [];

  for (let i = 0; i < 5; i++) {
    layers.push({
      id: uuidv4(),
      name: `Layer ${i + 1} - ${materials[i]}`,
      material: materials[i],
      thickness: 0.5 + Math.random() * 2,
      orderIndex: i,
      geometry: {
        type: 'box',
        dimensions: {
          width: 100 + Math.random() * 50,
          height: 100 + Math.random() * 50,
          depth: 0.5 + Math.random() * 2
        }
      }
    });
  }

  return layers;
}

export function generateMockSensitiveNodes(taskId: string): SensitiveNode[] {
  const nodes: SensitiveNode[] = [];
  const nodeNames = ['N1 - Inverter Input', 'N2 - SRAM Cell A', 'N3 - Flip-Flop CLK', 'N4 - Sense Amp', 'N5 - Output Buffer'];

  for (let i = 0; i < 5; i++) {
    nodes.push({
      id: uuidv4(),
      name: nodeNames[i],
      position: {
        x: 20 + Math.random() * 60,
        y: 20 + Math.random() * 60,
        z: 1 + Math.random() * 3
      },
      thresholdCharge: 0.5 + Math.random() * 1.5
    });
  }

  return nodes;
}

export function generateMockParticleTracks(count: number = 50): ParticleTrack[] {
  const tracks: ParticleTrack[] = [];
  const particleTypes = [ParticleType.PROTON, ParticleType.HEAVY_ION, ParticleType.ALPHA];

  for (let i = 0; i < count; i++) {
    const startX = Math.random() * 100;
    const startY = Math.random() * 100;
    const startZ = 10;
    const positions = [{ x: startX, y: startY, z: startZ }];
    const energyLoss: number[] = [];
    
    let currentZ = startZ;
    let currentX = startX;
    let currentY = startY;
    let energy = 50 + Math.random() * 200;

    while (currentZ > 0 && energy > 0) {
      currentZ -= 0.5 + Math.random() * 1;
      currentX += (Math.random() - 0.5) * 2;
      currentY += (Math.random() - 0.5) * 2;
      const loss = 1 + Math.random() * 5;
      energy -= loss;
      positions.push({ x: currentX, y: currentY, z: Math.max(0, currentZ) });
      energyLoss.push(loss);
    }

    tracks.push({
      id: uuidv4(),
      particleType: particleTypes[Math.floor(Math.random() * particleTypes.length)],
      initialEnergy: 50 + Math.random() * 200,
      positions,
      energyLoss
    });
  }

  return tracks;
}

export function generateMockEnergyDepositions(count: number = 200): EnergyDeposition[] {
  const depositions: EnergyDeposition[] = [];

  for (let i = 0; i < count; i++) {
    depositions.push({
      id: uuidv4(),
      position: {
        x: Math.random() * 100,
        y: Math.random() * 100,
        z: Math.random() * 10
      },
      energy: Math.random() * 10,
      particleId: uuidv4()
    });
  }

  return depositions;
}

export function generateMockAlerts(taskId: string, nodes: SensitiveNode[]): Alert[] {
  const alerts: Alert[] = [];
  const levels = [AlertLevel.WARNING, AlertLevel.DANGER, AlertLevel.CRITICAL];
  const messages = [
    '电荷收集量超过预警阈值',
    '敏感节点可能发生单粒子翻转',
    '闩锁风险增加，需要立即复核'
  ];

  for (let i = 0; i < 3; i++) {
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

export function runMonteCarloSimulation(taskId: string, onProgress?: (progress: number) => void): Promise<{
  tracks: ParticleTrack[];
  depositions: EnergyDeposition[];
  errorRate: number;
}> {
  return new Promise((resolve) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      if (onProgress) onProgress(progress);
      
      if (progress >= 100) {
        clearInterval(interval);
        const tracks = generateMockParticleTracks(100);
        const depositions = generateMockEnergyDepositions(500);
        const errorRate = 0.002 + Math.random() * 0.008;
        
        resolve({ tracks, depositions, errorRate });
      }
    }, 200);
  });
}

