
import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { authenticateToken, requireRole } from '../middleware/auth';
import * as authController from '../controllers/authController';
import * as taskController from '../controllers/taskController';
import * as simulationController from '../controllers/simulationController';
import * as hardeningController from '../controllers/hardeningController';
import * as approvalController from '../controllers/approvalController';
import * as statisticsController from '../controllers/statisticsController';
import * as reportController from '../controllers/reportController';

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

router.post('/auth/login', authController.login);
router.post('/auth/logout', authenticateToken, authController.logout);
router.get('/auth/me', authenticateToken, authController.getCurrentUser);

router.get('/tasks', authenticateToken, taskController.getTasks);
router.get('/tasks/:id', authenticateToken, taskController.getTaskById);
router.post('/tasks', authenticateToken, taskController.createTask);
router.put('/tasks/:id/status', authenticateToken, taskController.updateTaskStatus);
router.post('/tasks/:id/upload', authenticateToken, upload.single('layout'), taskController.uploadLayout);

router.post('/tasks/:id/simulate', authenticateToken, simulationController.startSimulation);
router.get('/simulation/:taskId/results', authenticateToken, simulationController.getSimulationResults);
router.get('/monitor/:taskId', authenticateToken, simulationController.getMonitorData);
router.post('/alerts/:alertId/acknowledge', authenticateToken, simulationController.acknowledgeAlert);

router.get('/recommendations', authenticateToken, hardeningController.getRecommendations);
router.post('/hardening/:taskId', authenticateToken, hardeningController.applyHardeningMeasures);
router.get('/hardening/:taskId/history', authenticateToken, hardeningController.getHardeningHistory);

router.get('/approvals/pending', authenticateToken, approvalController.getPendingApprovals);
router.post('/approvals/:taskId', authenticateToken, approvalController.submitApproval);
router.get('/approvals/:taskId/history', authenticateToken, approvalController.getApprovalHistory);

router.get('/statistics/daily', authenticateToken, statisticsController.getDailyStatistics);
router.get('/statistics/radar', authenticateToken, statisticsController.getRadarData);
router.get('/statistics/overview', authenticateToken, statisticsController.getOverviewStats);

router.get('/reports/:taskId', authenticateToken, reportController.generateReport);
router.get('/reports/:taskId/export', authenticateToken, reportController.exportRawData);

export default router;

