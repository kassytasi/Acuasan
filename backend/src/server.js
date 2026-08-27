import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import usuarioRoutes from './routes/usuarioRoutes.js';
import { requestLogger } from './middleware/authMiddleware.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.join(__dirname, '..', '..');
const BACKEND_DIR = path.join(__dirname, '..');
const ARCHIVOS_DIR = path.join(ROOT_DIR, 'archivos');
const FRONTEND_DIR = path.join(ROOT_DIR, 'frontend');

dotenv.config({ path: path.join(BACKEND_DIR, '.env') });

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '200mb' }));
app.use(express.urlencoded({ extended: true, limit: '200mb' }));
app.use(requestLogger);

// Rutas de Usuario y Autenticación
app.use('/api', usuarioRoutes);

// Función auxiliar para escanear catálogo de archivos PDF
const scanArchivos = () => {
  const database = {};
  const yearsSet = new Set(['2025', '2026']);

  if (!fs.existsSync(ARCHIVOS_DIR)) {
    try { fs.mkdirSync(ARCHIVOS_DIR, { recursive: true }); } catch (e) {}
  }

  const years = fs.existsSync(ARCHIVOS_DIR)
    ? fs.readdirSync(ARCHIVOS_DIR, { withFileTypes: true })
        .filter(d => d.isDirectory() && /^\d{4}$/.test(d.name))
        .map(d => d.name)
    : [];

  years.forEach(y => yearsSet.add(y));

  for (const year of yearsSet) {
    database[year] = {};
    for (let m = 1; m <= 12; m++) {
      const monthCode = String(m).padStart(2, '0');
      database[year][monthCode] = [];
    }

    const yearPath = path.join(ARCHIVOS_DIR, year);
    if (!fs.existsSync(yearPath)) continue;

    const months = fs.readdirSync(yearPath, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => d.name);

    for (const monthDir of months) {
      let monthCode = monthDir;
      if (!/^\d{2}$/.test(monthCode)) {
        const monthNumMatch = monthDir.match(/^\d{1,2}/);
        if (monthNumMatch) {
          monthCode = String(parseInt(monthNumMatch[0], 10)).padStart(2, '0');
        }
      }
      if (!database[year][monthCode]) {
        database[year][monthCode] = [];
      }

      const monthPath = path.join(yearPath, monthDir);
      const files = fs.readdirSync(monthPath)
        .filter(f => f.toLowerCase().endsWith('.pdf'))
        .sort((a, b) => {
          const dayA = parseInt(a.match(/^(\d{1,2})/)?.[1] || '0', 10);
          const dayB = parseInt(b.match(/^(\d{1,2})/)?.[1] || '0', 10);
          return dayA - dayB;
        });

      for (const file of files) {
        const filePath = path.join(monthPath, file);
        try {
          const stats = fs.statSync(filePath);
          const sizeMB = parseFloat((stats.size / (1024 * 1024)).toFixed(2));
          const dayMatch = file.match(/^(\d{1,2})/);
          const day = dayMatch ? parseInt(dayMatch[1], 10) : 1;

          database[year][monthCode].push({
            day,
            pdfFile: file,
            pdfSizeMB: sizeMB
          });
        } catch (e) {
          console.error('Error leyendo archivo:', filePath, e);
        }
      }
    }
  }

  return { database, years: Array.from(yearsSet) };
};

// Endpoints de Gestión de PDFs
app.get('/api/documents', (req, res) => {
  const data = scanArchivos();
  res.status(200).json({ success: true, ...data });
});

app.post('/api/upload', (req, res) => {
  try {
    const { year, month, day, fileName, base64Data } = req.body || {};
    if (!year || !month || !fileName || !base64Data) {
      return res.status(400).json({ success: false, error: 'Faltan parámetros requeridos.' });
    }

    const yearStr = String(year);
    const monthStr = String(month).padStart(2, '0');
    const targetFolder = path.join(ARCHIVOS_DIR, yearStr, monthStr);

    if (!fs.existsSync(targetFolder)) {
      fs.mkdirSync(targetFolder, { recursive: true });
    }

    let safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    if (!safeName.toLowerCase().endsWith('.pdf')) safeName += '.pdf';

    if (day && !/^\d{1,2}/.test(safeName)) {
      const dayStr = String(day).padStart(2, '0');
      safeName = `${dayStr}-${safeName}`;
    }

    const targetPath = path.join(targetFolder, safeName);
    const buffer = Buffer.from(base64Data, 'base64');
    fs.writeFileSync(targetPath, buffer);

    console.log(`[PDF GUARDADO] ${yearStr}/${monthStr}/${safeName} (${(buffer.length / (1024*1024)).toFixed(2)} MB)`);

    const updated = scanArchivos();
    res.status(200).json({
      success: true,
      message: 'PDF guardado con éxito',
      savedFile: safeName,
      ...updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/upload-batch', (req, res) => {
  try {
    const { year, month, files } = req.body || {};
    if (!year || !month || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ success: false, error: 'Faltan parámetros o archivos para el lote.' });
    }

    const yearStr = String(year);
    const monthStr = String(month).padStart(2, '0');
    const targetFolder = path.join(ARCHIVOS_DIR, yearStr, monthStr);

    if (!fs.existsSync(targetFolder)) {
      fs.mkdirSync(targetFolder, { recursive: true });
    }

    let savedCount = 0;
    for (const item of files) {
      if (!item.fileName || !item.base64Data) continue;

      let safeName = item.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
      if (!safeName.toLowerCase().endsWith('.pdf')) safeName += '.pdf';

      if (item.day && !/^\d{1,2}/.test(safeName)) {
        const dayStr = String(item.day).padStart(2, '0');
        safeName = `${dayStr}-${safeName}`;
      }

      const targetPath = path.join(targetFolder, safeName);
      const buffer = Buffer.from(item.base64Data, 'base64');
      fs.writeFileSync(targetPath, buffer);
      savedCount++;
    }

    console.log(`[LOTE GUARDADO] ${savedCount} PDFs en ${yearStr}/${monthStr}`);
    const updated = scanArchivos();
    res.status(200).json({
      success: true,
      message: `${savedCount} archivos guardados correctamente`,
      savedCount,
      ...updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/delete', (req, res) => {
  try {
    const { year, month, fileName } = req.body || {};
    if (!year || !month || !fileName) {
      return res.status(400).json({ success: false, error: 'Faltan parámetros.' });
    }
    const safeName = path.basename(fileName);
    const targetPath = path.join(ARCHIVOS_DIR, String(year), String(month).padStart(2, '0'), safeName);
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    const updated = scanArchivos();
    res.status(200).json({ success: true, ...updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Servicio de PDFs para visualización inline
app.use('/archivos', (req, res, next) => {
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('Content-Type', 'application/pdf');
  next();
}, express.static(ARCHIVOS_DIR));

// Servicio del Frontend
app.use(express.static(FRONTEND_DIR));

// Iniciar Servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log('\n=====================================================');
  console.log('  🌊 ACUASAN E.S.P. - SAN GIL, SANTANDER');
  console.log('  Servidor Backend MVC con Express & MongoDB Atlas');
  console.log('-----------------------------------------------------');
  console.log(`  🚀 Servidor Web & API: http://localhost:${PORT}`);
  console.log(`  📂 API Documentos: http://localhost:${PORT}/api/documents`);
  console.log('=====================================================\n');
});
