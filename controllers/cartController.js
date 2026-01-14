import Cart from '../models/cartModel.js';
import Product from '../models/productModel.js';
import User from '../models/userModel.js';
import { v4 as uuidv4 } from 'uuid';

export const addToCart = async (req, res) => {
  try {
    
    const userId = req.user._id;
    const productId = req.body.productId;
    const quantity = req.body.quantity || 1;

    if(!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Check if user exists
    const userFound = await User.findById(userId);

    if (!userFound) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if product exists
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // check is stock is lower than required quantity
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} items available in stock`
      });
    }

    const price = product.price;
    const itemTotal = price * quantity;
    
    // check if user's product exist in cart
    const carts = await Cart.findOne({ userId: userId, productId: productId, status: 'pending' });
    
    if (!carts) {
      // create new cart items
      const newItem = {
        userId: userId,
        productId: productId,
        quantity: quantity,
        price: price,
        total: price * quantity,
        status: 'pending'
      }
      
      const addedToCart = await Cart.create([newItem]);
    
      if (!addedToCart) {
        return res.status(400).json({
          success: false,
          message: "Failed to add item to cart"
        });
      }

    }else{

      const cartId = carts._id; // getting the cart ID

      // add new items into cart 
      const newQuantity = carts.quantity + quantity;
      const newTotal = carts.price * newQuantity;
      console.log(carts.quantity);
      const updateCart = await Cart.findByIdAndUpdate(
        { _id: cartId },
        { $set: { quantity: newQuantity, total: newTotal } },
        { new: true }
      );

      if (!updateCart) {
        return res.status(400).json({
          success: false,
          message: "Failed to update item in cart"
        });
      }

    }

    // update stock quantity
      const updateProductStock = await Product.findByIdAndUpdate(
        productId,
        { $inc: { stock: -quantity } }, // Decrease stock
        { new: true }
      );

      if (!updateProductStock) {
        return res.status(400).json({
          success: false,
          message: "Failed to update product stock"
        });
      }
    
    res.status(200).json({
      success: true,
      message: 'Item added to cart',
      data: carts
    });

  } catch (error) {
    console.error('Add to cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to add item to cart',
      error: error.message
    });
  }
}

// Get cart function
export const getCart = async (req, res) => {
  try {

    const userId = req.user._id;

    // Check if user exists
    const userFound = await User.findById(userId);

    if (!userFound) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // check if user's product exist in cart
    const carts = await Cart.find({ userId: userId, status: 'pending' });
    
    res.status(200).json({
      success: true,
      data: carts
    });

  } catch (error) {
    console.error('Get cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get cart',
      error: error.message
    });
  }
}

// Increase quantity of items in cart
export const increaseQuantity = async (req, res) => {
  try {
    const userId = req.user._id;
    const productId = req.body.productId;
    const quantity = req.body.quantity || 1;

    if(!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Check if user exists
    const userFound = await User.findById(userId);

    if (!userFound) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if product exists
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // check is stock is lower than required quantity
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} items available in stock`
      });
    }

    const price = product.price;
    
    // check if user's product exist in cart
    const carts = await Cart.findOne({ userId: userId, productId: productId, status: 'pending' });

    const cartId = carts._id; // get cart ID
    
    const newQuantity = carts.quantity + quantity;
    const newTotal = carts.price * newQuantity;
      
    const updateCart = await Cart.findByIdAndUpdate(
      { _id: cartId },
      { $set: { quantity: newQuantity, total: newTotal } },
      { new: true }
    );

      if (!updateCart) {
        return res.status(400).json({
          success: false,
          message: "Failed to update item in cart"
        });
      }

      // update stock quantity
      const updateProductStock = await Product.findByIdAndUpdate(
        productId,
        { $inc: { stock: -quantity } }, // Decrease stock quantity
        { new: true }
      );

      if (!updateProductStock) {
        return res.status(400).json({
          success: false,
          message: "Failed to update product stock"
        });
      }
    
    res.status(200).json({
      success: true,
      message: 'Item quantity increased'
    });

  } catch (error) {
    console.error('Increase cart quantity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to increase cart item'
    });
  }
};

// Decrease quantity of items in cart
export const decreaseQuantity = async (req, res) => {
  try {
    const userId = req.user._id;
    const productId = req.body.productId;
    const quantity = req.body.quantity || 1;

    if(!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Check if user exists
    const userFound = await User.findById(userId);

    if (!userFound) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if product exists
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const price = product.price;
    
    // check if user's product exist in cart
    const carts = await Cart.findOne({ userId: userId, productId: productId, status: 'pending' });

    const cartId = carts._id; // get cart ID
    
    const newQuantity = carts.quantity - quantity;
    const newTotal = carts.price * newQuantity;
      
    const updateCart = await Cart.findByIdAndUpdate(
      { _id: cartId },
      { $set: { quantity: newQuantity, total: newTotal } },
      { new: true }
    );

      if (!updateCart) {
        return res.status(400).json({
          success: false,
          message: "Failed to update item in cart"
        });
      }

      // update stock quantity
      const updateProductStock = await Product.findByIdAndUpdate(
        productId,
        { $inc: { stock: +quantity } }, // Increase stock quantity
        { new: true }
      );

      if (!updateProductStock) {
        return res.status(400).json({
          success: false,
          message: "Failed to update product stock"
        });
      }
    
    res.status(200).json({
      success: true,
      message: 'Item quantity decreased'
    });

  } catch (error) {
    console.error('Decrease cart quantity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to decrease cart quantity'
    });
  }
};

// Remove item from cart
export const removeFromCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const productId = req.body.productId;

    if(!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Check if user exists
    const userFound = await User.findById(userId);

    if (!userFound) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if product exists
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    // check if user's product exist in cart
    const carts = await Cart.findOne({ userId: userId, productId: productId, status: 'pending' });

    if (!carts) {
        return res.status(404).json({
          success: false,
          message: "Cart ID does not exist"
        });
      }

    const cartId = carts._id; // get cart ID
    const quantity = carts.quantity; // get the item quantity in the cart
      
    const deletedItem = await Cart.findByIdAndDelete(
      { _id: cartId }
    );

      if (!deletedItem) {
        return res.status(400).json({
          success: false,
          message: "Failed to remove item in cart"
        });
      }

      // update stock quantity
      const updateProductStock = await Product.findByIdAndUpdate(
        productId,
        { $inc: { stock: +quantity } }, // Increase stock quantity
        { new: true }
      );

      if (!updateProductStock) {
        return res.status(400).json({
          success: false,
          message: "Failed to update product stock"
        });
      }
    
    res.status(200).json({
      success: true,
      message: 'Item successfully removed'
    });

  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove item from cart'
    });
  }
};


