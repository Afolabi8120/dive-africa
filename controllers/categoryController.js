import Category from '../models/categoryModel.js';

// Create Category
export const createCategory = async (req, res) => {

    try {

        const name = req.body.name;
        const description = req.body.description;

        if(!name) {
            return res.status(400).json({ success: false, message: "Category name is required!" });
        }

        const category = await Category.findOne({name})

        if(category) {
            return res.status(409).json({ success: false, message: "Category name already exist" });
        }

        const categoryData = {
            name: name,
            description: description
        };

        const savedCategory = await Category.create(categoryData);

        if (!savedCategory) {
            return res.status(404).json({ success: false, message: 'Failed to create category' });
        }
        
        return res.status(201).json({
            success: true,
            message: "Category successfully created",
            savedCategory
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: `Error creating category. ${error.message}` });
    }
};

// Get single category
export const getSingleCategory = async (req, res) => {

    try {

        const { id } = req.params;

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({ success: false, message: 'No category found' });
        }

        return res.status(200).json({ 
            success: true, 
            message: "Category fetched",
            category
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: `Error fetching category data. ${error.message}` });
    }
};

// Get all category
export const getAllCategory = async (req, res) => {

    try {

        const categories = await Category.find();

        if (!categories) {
            return res.status(400).json({ success: false, message: 'No category found' });
        }

        return res.status(200).json({ 
            success: true, 
            message: "Categories fetched",
            categories
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: `Error fetching all category data. ${error.message}` });
    }
};

// Update category
export const updateCategory = async (req, res) => {

    try {

        const category_id = req.params.id;
        const name = req.body.name;
        const description = req.body.description;

        if(!category_id || !name) {
            return res.status(40).json({ message: 'All input fields are required' });
        }

        const fetchedCategory = await Category.findById(category_id);

        if (!fetchedCategory) {
            return res.status(404).json({ message: 'Category not found' });
        }

        const categoryData = {
            name: name,
            description: description
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            categoryData,
            { new: true, runValidators: true }
        );

        if (!updatedCategory) {
            return res.status(404).json({ message: 'Failed to update category' });
        }

        return res.status(200).json({
            success: true,
            message: "Category successfully updated"
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: `Error updating category. ${error.message}` });
    }
};

// Delete Category
export const deleteCategory = async (req, res) => {

    try {

        const category_id = req.params.id;

        if(!category_id) {
            return res.status(400).json({ success: false, message: 'Category ID is required' });
        }

        const category = await Category.findById(category_id);

        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        const deletedCategory = await Category.findByIdAndDelete(category_id);

        if (!deletedCategory) {
            return res.status(400).json({ success: false, message: 'Failed to delete category' });
        }

        res.status(200).json({
            success: true,
            message: "Category successfully deleted"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Failed to delete product. ${error.message}`
        });
    }
};

