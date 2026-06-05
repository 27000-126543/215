
export enum TaskStatus {
  PENDING_SUBMISSION = 'pending_submission',
  MODEL_VALIDATION = 'model_validation',
  TRANSPORT_SIMULATION = 'transport_simulation',
  DEPOSITION_ANALYSIS = 'deposition_analysis',
  ERROR_RATE_EVALUATION = 'error_rate_evaluation',
  HARDENING_ITERATION = 'hardening_iteration',
  COMPLETED = 'completed',
  ABNORMAL = 'abnormal',
  PAUSED = 'paused'
}

export enum ParticleType {
  PROTON = 'proton',
  NEUTRON = 'neutron',
  ALPHA = 'alpha',
  HEAVY_ION = 'heavy_ion',
  ELECTRON = 'electron',
  GAMMA = 'gamma'
}

export enum AlertLevel {
  WARNING = 'warning',
  DANGER = 'danger',
  CRITICAL = 'critical'
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export enum HardeningMeasureType {
  GUARD_RING = 'guard_ring',
  ISOLATION_TRENCH = 'isolation_trench',
  DOPING_ADJUSTMENT = 'doping_adjustment',
  LAYOUT_SPACING = 'layout_spacing',
  OTHER = 'other'
}

export type UserRole = 
  | 'design_engineer' 
  | 'radiation_engineer' 
  | 'chief_engineer' 
  | 'chief_scientist' 
  | 'fab_team' 
  | 'admin';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  name: string;
  createdAt: Date;
}

export interface EnergySpectrum {
  min: number;
  max: number;
  unit: string;
}

export interface RadiationParams {
  particleType: ParticleType;
  energySpectrum: EnergySpectrum[];
  flux: number;
  fluence: number;
  exposureTime: number;
}

export interface DeviceLayer {
  id: string;
  name: string;
  material: string;
  thickness: number;
  geometry: any;
  orderIndex: number;
}

export interface SensitiveNode {
  id: string;
  name: string;
  position: { x: number; y: number; z: number };
  thresholdCharge: number;
  currentCharge?: number;
  alertLevel?: 'normal' | 'warning' | 'danger';
}

export interface DeviceInfo {
  name: string;
  type: string;
  technologyNode: number;
  layers: DeviceLayer[];
  sensitiveNodes: SensitiveNode[];
}

export interface HardeningMeasure {
  id: string;
  type: HardeningMeasureType;
  parameters: Record<string, number>;
  description: string;
}

export interface HardeningRecord {
  id: string;
  iteration: number;
  timestamp: Date;
  measures: HardeningMeasure[];
  errorRateBefore: number;
  errorRateAfter: number;
  improvement: number;
  reviewedBy: string;
}

export interface StatusRecord {
  id: string;
  status: TaskStatus;
  timestamp: Date;
  operator: string;
  remark: string;
}

export interface SimulationTask {
  id: string;
  name: string;
  description: string;
  status: TaskStatus;
  createdBy: string;
  creatorName?: string;
  deviceInfo?: DeviceInfo;
  radiationParams?: RadiationParams;
  iterations: number;
  currentIteration: number;
  errorRate?: number;
  targetErrorRate: number;
  hardeningHistory: HardeningRecord[];
  statusHistory: StatusRecord[];
  layoutFilePath?: string;
  modelFilePath?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EnergyDeposition {
  id: string;
  position: { x: number; y: number; z: number };
  energy: number;
  particleId: string;
}

export interface ParticleTrack {
  id: string;
  particleType: ParticleType;
  initialEnergy: number;
  positions: { x: number; y: number; z: number }[];
  energyLoss: number[];
}

export interface SimulationRun {
  id: string;
  taskId: string;
  iteration: number;
  status: string;
  particleCount: number;
  duration?: number;
  startedAt?: Date;
  completedAt?: Date;
  tracks?: ParticleTrack[];
  depositions?: EnergyDeposition[];
}

export interface Alert {
  id: string;
  taskId: string;
  nodeId: string;
  nodeName?: string;
  level: AlertLevel;
  message: string;
  timestamp: Date;
  acknowledged: boolean;
  acknowledgedBy?: string;
}

export interface Approval {
  id: string;
  taskId: string;
  level: 1 | 2;
  approverId: string;
  approverName?: string;
  status: ApprovalStatus;
  comments: string;
  timestamp: Date;
}

export interface Recommendation {
  id: string;
  deviceType: string;
  radiationSource: ParticleType;
  hardeningMeasures: HardeningMeasure[];
  estimatedErrorRate: number;
  confidence: number;
  usageCount: number;
  similarCases?: string[];
}

export interface DailyStatistics {
  date: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  hardeningConvergences: number;
  averageIterations: number;
  predictionAccuracy: number;
  rectificationEfficiency: number;
}

export interface RadarData {
  category: string;
  value: number;
  fullMark: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface CreateTaskRequest {
  name: string;
  description: string;
  targetErrorRate: number;
  radiationParams: RadiationParams;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export const TaskStatusLabels: Record<TaskStatus, string> = {
  [TaskStatus.PENDING_SUBMISSION]: '待提交',
  [TaskStatus.MODEL_VALIDATION]: '模型校验',
  [TaskStatus.TRANSPORT_SIMULATION]: '输运模拟',
  [TaskStatus.DEPOSITION_ANALYSIS]: '沉积分析',
  [TaskStatus.ERROR_RATE_EVALUATION]: '错误率评估',
  [TaskStatus.HARDENING_ITERATION]: '加固迭代',
  [TaskStatus.COMPLETED]: '完成',
  [TaskStatus.ABNORMAL]: '异常',
  [TaskStatus.PAUSED]: '已暂停'
};

export const TaskStatusColors: Record<TaskStatus, string> = {
  [TaskStatus.PENDING_SUBMISSION]: 'bg-gray-500',
  [TaskStatus.MODEL_VALIDATION]: 'bg-blue-500',
  [TaskStatus.TRANSPORT_SIMULATION]: 'bg-cyan-500',
  [TaskStatus.DEPOSITION_ANALYSIS]: 'bg-purple-500',
  [TaskStatus.ERROR_RATE_EVALUATION]: 'bg-yellow-500',
  [TaskStatus.HARDENING_ITERATION]: 'bg-orange-500',
  [TaskStatus.COMPLETED]: 'bg-green-500',
  [TaskStatus.ABNORMAL]: 'bg-red-500',
  [TaskStatus.PAUSED]: 'bg-amber-600'
};

export const ParticleTypeLabels: Record<ParticleType, string> = {
  [ParticleType.PROTON]: '质子',
  [ParticleType.NEUTRON]: '中子',
  [ParticleType.ALPHA]: 'α粒子',
  [ParticleType.HEAVY_ION]: '重离子',
  [ParticleType.ELECTRON]: '电子',
  [ParticleType.GAMMA]: 'γ射线'
};

export const UserRoleLabels: Record<UserRole, string> = {
  design_engineer: '设计工程师',
  radiation_engineer: '抗辐射工程师',
  chief_engineer: '项目总师',
  chief_scientist: '首席科学家',
  fab_team: '流片团队',
  admin: '系统管理员'
};

export const AlertLevelLabels: Record<AlertLevel, string> = {
  [AlertLevel.WARNING]: '警告',
  [AlertLevel.DANGER]: '危险',
  [AlertLevel.CRITICAL]: '严重'
};

export const HardeningMeasureTypeLabels: Record<HardeningMeasureType, string> = {
  [HardeningMeasureType.GUARD_RING]: '抗辐射环',
  [HardeningMeasureType.ISOLATION_TRENCH]: '隔离沟槽',
  [HardeningMeasureType.DOPING_ADJUSTMENT]: '掺杂调整',
  [HardeningMeasureType.LAYOUT_SPACING]: '版图间距',
  [HardeningMeasureType.OTHER]: '其他措施'
};

