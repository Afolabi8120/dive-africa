import { Router } from 'express';
import { authorize, protect } from '../middlewares/authMiddleware.js';
import { changePassword, editProfile, getUserProfile } from '../controllers/userController.js';
import { initializeTransaction, verifyReference } from '../controllers/paymentController.js';
import { logout } from '../controllers/authController.js';
import { getAllProducts, getSingleProduct, getProductByName } from '../controllers/productController.js';
import { addToCart, getCart, increaseQuantity, decreaseQuantity, removeFromCart } from '../controllers/cartController.js';
import { checkout, getOrderHistory, getOrderDetails, changeOrderStatus, trackOrderStatus } from '../controllers/orderController.js';

const userRouter = Router();

userRouter.get('/products', protect, authorize('user'), getAllProducts);
userRouter.get('/view-product/:id', protect, authorize('user'), getSingleProduct);
userRouter.get('/search', protect, authorize('user'), getProductByName);
userRouter.get('/orders', protect, authorize('user'), getOrderHistory);
userRouter.get('/orders/:id', protect, authorize('user'), getOrderDetails);
userRouter.post('/track-order', protect, authorize('user'), trackOrderStatus);

userRouter.post('/change-password', protect, authorize('user'), changePassword); // user changing password
userRouter.post('/edit-profile', protect, authorize('user'), editProfile); // edit profile
userRouter.post('/add-to-cart', protect, authorize('user'), addToCart); // add to cart
userRouter.get('/cart', protect, authorize('user'), getCart); // view cart
userRouter.post('/cart/increase', protect, authorize('user'), increaseQuantity); // increase cart item
userRouter.post('/cart/decrease', protect, authorize('user'), decreaseQuantity); // decrease cart item
userRouter.delete('/cart/remove/:id', protect, authorize('user'), removeFromCart); // remove item from cart

userRouter.post('/cart/checkout', protect, authorize('user'), checkout); // user checkout

// GET
userRouter.get('/profile', protect, authorize('user'), getUserProfile); // edit profile
userRouter.get('/logout', protect, authorize('user'), logout); // Logout

// Payment route
userRouter.post('/payment/initialize', protect, authorize('user'), initializeTransaction);
userRouter.get('/payment/verify/:reference', verifyReference);

export default userRouter;
