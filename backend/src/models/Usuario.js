import { getDb, readLocalUsers, saveLocalUsers } from '../config/database.js';

export class Usuario {
  static async findByUsernameOrEmail(identifier) {
    const cleanId = String(identifier || '').trim().toLowerCase();
    if (!cleanId) return null;

    // Extraer prefijo antes del arroba si se ingresó un correo (ej: 'nathaa1023' de 'nathaa1023@acuasan.com')
    const prefix = cleanId.includes('@') ? cleanId.split('@')[0] : cleanId;

    let db = null;
    try { db = await getDb(); } catch (e) {}

    if (db) {
      // 1. Búsqueda exacta primero
      let user = await db.collection('usuarios').findOne({
        $or: [
          { email: new RegExp(`^${cleanId}$`, 'i') },
          { alternateEmail: new RegExp(`^${cleanId}$`, 'i') },
          { username: new RegExp(`^${cleanId}$`, 'i') }
        ]
      });
      if (user) return user;

      // 2. Búsqueda flexible por prefijo de correo o nombre de usuario
      user = await db.collection('usuarios').findOne({
        $or: [
          { username: new RegExp(`^${prefix}$`, 'i') },
          { email: new RegExp(`^${prefix}@`, 'i') },
          { alternateEmail: new RegExp(`^${prefix}@`, 'i') }
        ]
      });
      if (user) return user;
    }

    const localUsers = readLocalUsers();

    // 1. Coincidencia exacta local
    for (const key in localUsers) {
      const u = localUsers[key];
      if (
        (u.email && u.email.toLowerCase() === cleanId) ||
        (u.alternateEmail && u.alternateEmail.toLowerCase() === cleanId) ||
        (u.username && u.username.toLowerCase() === cleanId)
      ) {
        return u;
      }
    }

    // 2. Coincidencia flexible por prefijo (ej: nathaa1023@acuasan.com encuentra nathaa1023@gmail.com)
    for (const key in localUsers) {
      const u = localUsers[key];
      const userEmailPrefix = u.email && u.email.includes('@') ? u.email.split('@')[0].toLowerCase() : '';
      const userAltPrefix = u.alternateEmail && u.alternateEmail.includes('@') ? u.alternateEmail.split('@')[0].toLowerCase() : '';
      const uUsername = (u.username || '').toLowerCase();

      if (
        userEmailPrefix === prefix ||
        userAltPrefix === prefix ||
        uUsername === prefix ||
        (u.name && u.name.toLowerCase() === prefix)
      ) {
        return u;
      }
    }

    return null;
  }

  static async findByEmail(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    let db = null;
    try { db = await getDb(); } catch (e) {}

    if (db) {
      const user = await db.collection('usuarios').findOne({
        email: new RegExp(`^${cleanEmail}$`, 'i')
      });
      if (user) return user;
    }

    const localUsers = readLocalUsers();
    for (const key in localUsers) {
      if (localUsers[key].email && localUsers[key].email.toLowerCase() === cleanEmail) {
        return localUsers[key];
      }
    }
    return null;
  }

  static async getAll() {
    let db = null;
    try { db = await getDb(); } catch (e) {}

    if (db) {
      const users = await db.collection('usuarios').find({}).toArray();
      if (users && users.length > 0) {
        return { users, storage: 'mongodb_atlas' };
      }
    }

    const localUsers = readLocalUsers();
    const usersArray = Object.keys(localUsers).map(k => ({ ...localUsers[k] }));
    return { users: usersArray, storage: 'local_sync' };
  }

  static async create(userData) {
    const cleanUsername = String(userData.username || '').trim().toLowerCase();
    const userToSave = {
      name: userData.name.trim(),
      username: cleanUsername,
      email: userData.email.trim(),
      role: userData.role || 'funcionario',
      password: userData.password,
      createdAt: new Date().toISOString()
    };

    let db = null;
    try { db = await getDb(); } catch (e) {}

    if (db) {
      await db.collection('usuarios').insertOne(userToSave);
    }

    const localUsers = readLocalUsers();
    localUsers[cleanUsername] = { ...userToSave };
    saveLocalUsers(localUsers);

    return userToSave;
  }

  static async deleteByUsername(username) {
    const cleanUsername = String(username || '').trim().toLowerCase();
    let db = null;
    try { db = await getDb(); } catch (e) {}

    if (db) {
      await db.collection('usuarios').deleteOne({
        username: new RegExp(`^${cleanUsername}$`, 'i')
      });
    }

    const localUsers = readLocalUsers();
    if (localUsers[cleanUsername]) {
      delete localUsers[cleanUsername];
      saveLocalUsers(localUsers);
      return true;
    }
    return false;
  }

  static async update(username, setFields = {}, unsetFields = {}) {
    const cleanUsername = String(username || '').trim().toLowerCase();
    let db = null;
    try { db = await getDb(); } catch (e) {}

    if (db) {
      const updateDoc = {};
      if (Object.keys(setFields).length > 0) updateDoc.$set = setFields;
      if (Object.keys(unsetFields).length > 0) updateDoc.$unset = unsetFields;

      await db.collection('usuarios').updateOne(
        { username: new RegExp(`^${cleanUsername}$`, 'i') },
        updateDoc
      );
    }

    const localUsers = readLocalUsers();
    if (localUsers[cleanUsername]) {
      Object.assign(localUsers[cleanUsername], setFields);
      for (const k of Object.keys(unsetFields)) {
        delete localUsers[cleanUsername][k];
      }
      saveLocalUsers(localUsers);
    }
  }
}
