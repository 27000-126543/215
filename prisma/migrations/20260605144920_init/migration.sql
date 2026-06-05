-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "tasks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending_submission',
    "createdById" TEXT NOT NULL,
    "targetErrorRate" REAL NOT NULL DEFAULT 0.001,
    "currentErrorRate" REAL,
    "iterations" INTEGER NOT NULL DEFAULT 0,
    "currentIteration" INTEGER NOT NULL DEFAULT 0,
    "radiationParams" TEXT,
    "layoutFilePath" TEXT,
    "modelFilePath" TEXT,
    "deviceInfo" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "tasks_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "device_layers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taskId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "material" TEXT NOT NULL,
    "thickness" REAL NOT NULL,
    "geometry" TEXT,
    "orderIndex" INTEGER NOT NULL,
    CONSTRAINT "device_layers_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "sensitive_nodes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taskId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "positionX" REAL NOT NULL,
    "positionY" REAL NOT NULL,
    "positionZ" REAL NOT NULL,
    "thresholdCharge" REAL NOT NULL,
    CONSTRAINT "sensitive_nodes_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "simulation_runs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taskId" TEXT NOT NULL,
    "iteration" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "particleCount" INTEGER NOT NULL DEFAULT 0,
    "duration" REAL,
    "startedAt" DATETIME,
    "completedAt" DATETIME,
    CONSTRAINT "simulation_runs_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "particle_tracks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "simulationRunId" TEXT NOT NULL,
    "particleType" TEXT NOT NULL,
    "initialEnergy" REAL NOT NULL,
    "positions" TEXT NOT NULL,
    "energyLoss" TEXT NOT NULL,
    CONSTRAINT "particle_tracks_simulationRunId_fkey" FOREIGN KEY ("simulationRunId") REFERENCES "simulation_runs" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "energy_depositions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "simulationRunId" TEXT NOT NULL,
    "positionX" REAL NOT NULL,
    "positionY" REAL NOT NULL,
    "positionZ" REAL NOT NULL,
    "energy" REAL NOT NULL,
    "particleTrackId" TEXT,
    CONSTRAINT "energy_depositions_simulationRunId_fkey" FOREIGN KEY ("simulationRunId") REFERENCES "simulation_runs" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "energy_depositions_particleTrackId_fkey" FOREIGN KEY ("particleTrackId") REFERENCES "particle_tracks" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "hardening_records" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taskId" TEXT NOT NULL,
    "iteration" INTEGER NOT NULL,
    "errorRateBefore" REAL NOT NULL,
    "errorRateAfter" REAL NOT NULL,
    "reviewedById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "hardening_records_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "hardening_records_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "hardening_measures" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hardeningRecordId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "parameters" TEXT NOT NULL,
    "description" TEXT,
    CONSTRAINT "hardening_measures_hardeningRecordId_fkey" FOREIGN KEY ("hardeningRecordId") REFERENCES "hardening_records" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "status_history" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taskId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "operatorId" TEXT,
    "remark" TEXT,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "status_history_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "alerts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taskId" TEXT NOT NULL,
    "nodeId" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acknowledged" BOOLEAN NOT NULL DEFAULT false,
    "acknowledgedById" TEXT,
    CONSTRAINT "alerts_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "alerts_nodeId_fkey" FOREIGN KEY ("nodeId") REFERENCES "sensitive_nodes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "alerts_acknowledgedById_fkey" FOREIGN KEY ("acknowledgedById") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "approvals" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taskId" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "approverId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "comments" TEXT,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "approvals_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "approvals_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "recommendations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "deviceType" TEXT NOT NULL,
    "radiationSource" TEXT NOT NULL,
    "hardeningMeasures" TEXT NOT NULL,
    "estimatedErrorRate" REAL NOT NULL,
    "confidence" REAL NOT NULL,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
