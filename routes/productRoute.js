import { Router} from 'express';
import { getAllProducts, getSingleProduct, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js';

const productRouter = Router();

productRouter.get('/', getAllProducts);
productRouter.get('/:id', getSingleProduct);

export default productRouter;
