import { MongoClient } from 'mongodb';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_DIR = path.join(__dirname, '..', '..');
dotenv.config({ path: path.join(BACKEND_DIR, '.env') });

const USUARIOS_FILE = path.join(BACKEND_DIR, 'usuarios.json');

async function seed() {
  const uri = process.env.MONGO_URI;
  console.log('📡 Conectando a MongoDB Atlas...');
  console.log('URI:', uri.replace(/:([^@]+)@/, ':****@'));

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000
  });

  try {
    await client.connect();
    console.log('✅ Conexión establecida con MongoDB Atlas!');

    const db = client.db('acuasan_db');
    const collection = db.collection('usuarios');

    // Leer usuarios locales
    let localUsers = {};
    if (fs.existsSync(USUARIOS_FILE)) {
      localUsers = JSON.parse(fs.readFileSync(USUARIOS_FILE, 'utf8'));
    }

    const defaultUsers = [
      {
        name: 'Administrador Principal',
        username: 'admin',
        email: 'admin@acuasan.com',
        alternateEmail: 'nathaa1023@gmail.com',
        role: 'administrador',
        password: '123',
        createdAt: new Date().toISOString()
      },
      {
        name: 'Secretaría de Archivo',
        username: 'archivo',
        email: 'archivo@acuasan.com',
        alternateEmail: 'Almacen@Acuasan.gou.com',
        role: 'secretaria',
        password: '456',
        createdAt: new Date().toISOString()
      },
      {
        name: 'Nathalia Rueda',
        username: 'nathalia',
        email: 'nathalia@acuasan.com',
        role: 'administrador',
        password: '123',
        createdAt: new Date().toISOString()
      }
    ];

    // Combinar con localUsers si existen otros
    for (const k in localUsers) {
      const u = localUsers[k];
      if (!defaultUsers.some(d => d.username.toLowerCase() === u.username?.toLowerCase())) {
        defaultUsers.push({
          name: u.name || u.username,
          username: u.username.toLowerCase(),
          email: u.email,
          role: u.role || 'funcionario',
          password: u.password,
          createdAt: u.createdAt || new Date().toISOString()
        });
      }
    }

    console.log(`\n📦 Guardando ${defaultUsers.length} usuarios en la colección "usuarios"...`);

    for (const user of defaultUsers) {
      const result = await collection.updateOne(
        { username: user.username },
        { $set: user },
        { upsert: true }
      );
      if (result.upsertedCount > 0) {
        console.log(`  ➕ Creado: ${user.name} (@${user.username}) [${user.role}]`);
      } else {
        console.log(`  🔄 Actualizado: ${user.name} (@${user.username}) [${user.role}]`);
      }
    }

    // Crear índice único por username
    try {
      await collection.createIndex({ username: 1 }, { unique: true });
      console.log('✅ Índice único creado para el campo "username".');
    } catch (idxErr) {
      // Ignorar si ya existe
    }

    // Verificar cantidad de usuarios en MongoDB
    const count = await collection.countDocuments();
    const allUsers = await collection.find({}).toArray();

    console.log(`\n🎉 ¡Total de usuarios guardados en MongoDB Atlas: ${count}!`);
    console.log('Lista en base de datos:');
    allUsers.forEach(u => {
      console.log(` - ${u.name} | Usuario: ${u.username} | Rol: ${u.role} | Email: ${u.email}`);
    });

  } catch (err) {
    console.error('\n❌ Error al guardar en MongoDB Atlas:');
    console.error(err.message);
    if (err.message.includes('SSL alert number 80') || err.message.includes('ETIMEOUT') || err.message.includes('whitelist')) {
      console.log('\n⚠️ RECOMENDACIÓN DE SEGURIDAD ATLAS:');
      console.log('Asegúrate de permitir el acceso por IP en tu panel de MongoDB Atlas:');
      console.log('1. Entra a https://cloud.mongodb.com');
      console.log('2. Ve a Security > Network Access');
      console.log('3. Agrega la IP 0.0.0.0/0 (Allow from anywhere)');
    }
  } finally {
    await client.close();
  }
}

seed();
