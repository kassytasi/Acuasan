import { Router } from 'express';
import {
  login,
  register,
  getUsers,
  deleteUser,
  updateUser,
  forgotPassword,
  resetPassword
} from '../controllers/usuarioController.js';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.get('/users', getUsers);
router.post('/delete-user', deleteUser);
router.post('/update-user', updateUser);
router.put('/update-user', updateUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
