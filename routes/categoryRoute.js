import { Router} from 'express';
import { getAllCategory, getSingleCategory, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';

const categoryRouter = Router();

categoryRouter.post('/', createCategory);
categoryRouter.get('/', getAllCategory);
categoryRouter.get('/:id', getSingleCategory);
categoryRouter.put('/:id', updateCategory);
categoryRouter.delete('/:id', deleteCategory);

export default categoryRouter;
