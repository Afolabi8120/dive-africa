import Product from '../models/productModel.js';
import Category from '../models/categoryModel.js';
import fs from 'fs';
import path from 'path';

// Helper function to delete local files
const deleteLocalFile = (filePath) => {
  const fullPath = path.join(process.cwd(), filePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

// Get all products
export const getAllProducts = async (req, res) => {

    try {

        const products = await Product.find()

        if(!products) {
            return res.status(404).json({ success: false, message: "No product found" });
        }

        res.status(200).json({
            success: true,
            data: products
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: `Error fetching all product data. ${error.message}` });
    }
};

// Get single product
export const getSingleProduct = async (req, res) => {

    try {

        const { id } = req.params;

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'No product found' });
        }

        return res.status(200).json({ 
            success: true, 
            message: "Item fetched",
            product
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: `Error fetching product data. ${error.message}` });
    }
};

// Get single product by name
export const getProductByName = async (req, res) => {

    try {

        const { name } = req.query;
    
        if (!name || name.trim() === '') {
        return res.status(400).json({
            success: false,
            message: 'Please provide a product name to search'
        });
        }
        
        const products = await Product.find({
            name: { $regex: name, $options: 'i' }
        });

        if (!products) {
            return res.status(404).json({ success: false, message: 'No product found' });
        }

        return res.status(200).json({ 
            success: true, 
            message: "Item fetched",
            count: products.length,
            data: products
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: `Error fetching product data. ${error.message}` });
    }
};

// Create product
export const createProduct = async (req, res) => {

    try {
        
        const name = req.body.name;
        const code = req.body.code;
        const categoryId = req.body.categoryId;
        const price = req.body.price;
        const stock = req.body.stock;
        const description = req.body.description;
        const status = req.body.status;

        if(!name || !code || !categoryId || !price || !stock || !description || !status) {
            return res.status(400).json({ success: false, message: 'All input fields are required' });
        }
        
        const checkCategory = await Category.findById(categoryId);

        if (!checkCategory) {
            return res.status(404).json({ success: false, message: 'Category ID does not exist' });
        }

        // Handle uploaded images
        let images = [];

        if (req.files && req.files.length > 0) {
            console.log('Processing files:', req.files);
        
            images = req.files.map((file, index) => {
                const imageData = {
                filename: file.filename,
                path: file.path,
                url: `/uploads/products/${file.filename}`,
                alt: name || `Product image ${index + 1}`,
                isPrimary: index === 0
                };
                console.log('Image data:', imageData);
                return imageData;
            });
        } else {
            console.log('No files uploaded');
        }

        const productData = {
            name: name,
            code: code,
            categoryId: categoryId,
            price: price,
            stock: stock,
            description: description,
            images: images,
            status: status || 1
        };

        const product = await Product.create(productData);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Failed to create product' });
        }

        return res.status(201).json({
            success: true,
            message: "Product successfully created"
        });

    } catch (error) {
        // Delete uploaded images if product creation fails
        if (req.files && req.files.length > 0) {
        req.files.forEach(file => {
            deleteLocalFile(file.path);
        });
        }
        return res.status(500).json({ success: false, message: `Error creating product. ${error.message}` });
    }
};

// Update product
export const updateProduct = async (req, res) => {

    try {

        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const updateData = req.body;

        // Handle new image uploads
        if (req.files && req.files.length > 0) {
        const newImages = req.files.map((file, index) => ({
            filename: file.filename,
            path: file.path,
            alt: updateData.name || `Product image ${index + 1}`,
            isPrimary: index === 0 && product.images.length === 0
        }));

        updateData.images = [...product.images, ...newImages];
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({ message: 'Failed to update product' });
        }

        return res.status(200).json({
            success: true,
            message: "Product successfully updated"
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: `Error updating product. ${error.message}` });
    }
};

// Delete Product
export const deleteProduct = async (req, res) => {

    try {

        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Delete images from local storage
        if (product.images.length > 0) {
            product.images.forEach(image => {
                deleteLocalFile(image.path);
            });
        }

        deleteProduct = await Product.findByIdAndDelete(req.params.id);

        if (!deleteProduct) {
            return res.status(404).json({ message: 'Failed to delete product' });
        }

        res.status(200).json({
            success: true,
            message: "Product successfully deleted"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to delete product'
        });
    }
};

