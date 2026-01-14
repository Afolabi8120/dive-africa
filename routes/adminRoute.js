import { Router } from 'express';
import { authorize, protect } from '../middlewares/authMiddleware.js';
import { getAllUsers, getSingleUser, getUserProfile, changePassword, editProfile } from '../controllers/userController.js';
import { getAllProducts, getSingleProduct, createProduct, updateProduct, deleteProduct, getProductByName } from '../controllers/productController.js';
import { logout } from '../controllers/authController.js';
import { getOrderHistory, getOrderDetails, changeOrderStatus } from '../controllers/orderController.js';
import upload from '../middlewares/upload.js';

const adminRouter = Router();

// POST
adminRouter.post('/change-password', protect, authorize('admin'), changePassword); // admin changing password
adminRouter.post('/edit-profile', protect, authorize('admin'), editProfile);

// User and Admin profile
adminRouter.get('/users', protect, authorize('admin'), getAllUsers);
adminRouter.get('/users/:id', protect, authorize('admin'), getSingleUser);
adminRouter.get('/profile', protect, authorize('admin'), getUserProfile);
adminRouter.get('/logout', protect, authorize('admin'), logout);

// Admin accessing product data
adminRouter.get('/search', protect, authorize('admin'), getProductByName);
adminRouter.get('/products', protect, authorize('admin'), getAllProducts);
adminRouter.get('/view-product/:id', protect, authorize('admin'), getSingleProduct);
adminRouter.post('/create-product/', protect, authorize('admin'), upload.array('images', 5), createProduct);
adminRouter.put('/edit-product/:id', protect, authorize('admin'), upload.array('images', 5), updateProduct);
adminRouter.delete('/products/:id', protect, authorize('admin'), deleteProduct);

adminRouter.get('/orders', protect, authorize('user'), getOrderHistory);
adminRouter.get('/orders/:id', protect, authorize('user'), getOrderDetails);
adminRouter.post('/orders', protect, authorize('user'), changeOrderStatus);

export default adminRouter;
