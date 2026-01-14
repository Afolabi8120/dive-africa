import { Router } from 'express';
import { register, login, forgotPassword, resetPassword, verifyAccount } from '../controllers/authController.js'

const authRouter = Router();

authRouter.post('/register', register);

authRouter.post('/login', login);

authRouter.get('/verify-account/:token', verifyAccount);

authRouter.post('/forgot-password', forgotPassword);

authRouter.post('/reset-password/:token', resetPassword);

export default authRouter;
