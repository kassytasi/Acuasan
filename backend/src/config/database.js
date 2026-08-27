import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_DIR = path.join(__dirname, '..', '..');
dotenv.config({ path: path.join(BACKEND_DIR, '.env') });

const USUARIOS_FILE = path.join(BACKEND_DIR, 'usuarios.json');

// Operaciones locales sincronizadas
export const readLocalUsers = () => {
  try {
    if (fs.existsSync(USUARIOS_FILE)) {
      return JSON.parse(fs.readFileSync(USUARIOS_FILE, 'utf8'));
    }
  } catch (err) {
    console.error('Error leyendo usuarios.json local:', err);
  }
  return {};
};

export const saveLocalUsers = (usersObj) => {
  try {
    fs.writeFileSync(USUARIOS_FILE, JSON.stringify(usersObj, null, 2), 'utf8');
  } catch (err) {
    console.error('Error guardando usuarios.json local:', err);
  }
};

let mongoClient = null;
let mongoDb = null;
let isConnecting = false;
let lastFailedTime = 0;

export const getDb = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) return null;
  if (mongoDb) return mongoDb;
  if (isConnecting) return null;
  if (Date.now() - lastFailedTime < 15000) return null;

  try {
    isConnecting = true;
    mongoClient = new MongoClient(uri, {
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000
    });
    await mongoClient.connect();
    mongoDb = mongoClient.db('acuasan_db');
    console.log('✅ [MongoDB Atlas] Conexión establecida a la base de datos "acuasan_db"');

    // Sincronización bidireccional automática
    const localUsers = readLocalUsers();
    for (const key in localUsers) {
      const u = localUsers[key];
      if (u.username) {
        await mongoDb.collection('usuarios').updateOne(
          { username: u.username },
          { $set: u },
          { upsert: true }
        );
      }
    }

    const allDbUsers = await mongoDb.collection('usuarios').find({}).toArray();
    if (allDbUsers && allDbUsers.length > 0) {
      allDbUsers.forEach(u => {
        if (u.username) {
          localUsers[u.username] = {
            name: u.name || u.username,
            username: u.username,
            email: u.email,
            role: u.role || 'funcionario',
            password: u.password,
            createdAt: u.createdAt || new Date().toISOString()
          };
        }
      });
      saveLocalUsers(localUsers);
      console.log(`✅ [Base de Datos] ${allDbUsers.length} usuarios sincronizados en MongoDB Atlas y local.`);
    }

    isConnecting = false;
    return mongoDb;
  } catch (err) {
    isConnecting = false;
    mongoDb = null;
    lastFailedTime = Date.now();
    console.warn('⚠️ [MongoDB Atlas] Conexión en espera (usando respaldo sincronizado):', err.message);
    return null;
  }
};
