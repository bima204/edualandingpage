import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { testConnection } from './database.js';
import { verifyAdminToken, verifyStudentToken } from './middleware/authAdmin.js';
import { uploadImage, UPLOAD_DIR } from './middleware/uploadImage.js';
import {
  loginAdmin,
  registerStudent,
  getAdminProfile,
  updateAdminProfile,
} from './controllers/authController.js';
import {
  getStudentPortalData,
  updateStudentProfile,
  uploadPaymentProof,
  adminListStudents,
  adminCreateReport,
  adminDeleteReport,
  adminCreateBill,
  adminUpdateBillStatus,
  adminDeleteBill,
} from './controllers/studentController.js';
import {
  getPublicSiteData,
  getAdminSettings,
  updateSettingByKey,
  uploadSingleImage,
} from './controllers/siteController.js';
import {
  listFeatures,
  createFeature,
  updateFeature,
  deleteFeature,
} from './controllers/featureController.js';
import {
  listGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
} from './controllers/galleryController.js';
import {
  submitContactMessage,
  listMessages,
  markMessageRead,
  deleteMessage,
  getDashboardStats,
} from './controllers/messageController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5005;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static assets (uploaded photos & logos)
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
app.use('/static', express.static(path.resolve(__dirname, 'static')));

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await testConnection();
    res.json({ success: true, status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ success: false, status: 'error', message: err.message });
  }
});

// Public routes
app.get('/api/site', getPublicSiteData);
app.post('/api/contact', submitContactMessage);

// Auth routes (unified login for admin & siswa + student register)
app.post('/api/auth/login', loginAdmin);
app.post('/api/auth/register', registerStudent);
app.get('/api/auth/profile', verifyAdminToken, getAdminProfile);
app.put('/api/auth/profile', verifyAdminToken, updateAdminProfile);

// Student Portal routes (protected by siswa JWT)
app.get('/api/student/portal', verifyStudentToken, getStudentPortalData);
app.put('/api/student/profile', verifyStudentToken, updateStudentProfile);
app.post('/api/student/bills/:id/pay', verifyStudentToken, (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    return uploadPaymentProof(req, res);
  });
});

// Protected Admin routes
app.get('/api/admin/stats', verifyAdminToken, getDashboardStats);
app.get('/api/admin/settings', verifyAdminToken, getAdminSettings);
app.put('/api/admin/settings/:key', verifyAdminToken, updateSettingByKey);

app.post('/api/admin/upload', verifyAdminToken, (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    return uploadSingleImage(req, res);
  });
});

app.get('/api/admin/features', verifyAdminToken, listFeatures);
app.post('/api/admin/features', verifyAdminToken, createFeature);
app.put('/api/admin/features/:id', verifyAdminToken, updateFeature);
app.delete('/api/admin/features/:id', verifyAdminToken, deleteFeature);

app.get('/api/admin/gallery', verifyAdminToken, listGallery);
app.post('/api/admin/gallery', verifyAdminToken, (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    return createGalleryItem(req, res);
  });
});
app.put('/api/admin/gallery/:id', verifyAdminToken, (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    return updateGalleryItem(req, res);
  });
});
app.delete('/api/admin/gallery/:id', verifyAdminToken, deleteGalleryItem);

app.get('/api/admin/messages', verifyAdminToken, listMessages);
app.patch('/api/admin/messages/:id/read', verifyAdminToken, markMessageRead);
app.delete('/api/admin/messages/:id', verifyAdminToken, deleteMessage);

// Admin Student, Learning Reports & Billing management
app.get('/api/admin/students', verifyAdminToken, adminListStudents);
app.post('/api/admin/students/reports', verifyAdminToken, adminCreateReport);
app.delete('/api/admin/students/reports/:id', verifyAdminToken, adminDeleteReport);
app.post('/api/admin/students/bills', verifyAdminToken, adminCreateBill);
app.patch('/api/admin/students/bills/:id/status', verifyAdminToken, adminUpdateBillStatus);
app.delete('/api/admin/students/bills/:id', verifyAdminToken, adminDeleteBill);

// Serve production build
const distDir = path.resolve(__dirname, '../dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/static')) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      name: 'EduA Indonesia Company Profile API',
      status: 'running',
      frontend: 'http://localhost:5175',
    });
  });
}

app.listen(PORT, () => {
  console.log(`[EduA API] Server berjalan di http://localhost:${PORT}`);
});
