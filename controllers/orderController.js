import Cart from '../models/cartModel.js';
import Order from '../models/orderModel.js';
import User from '../models/userModel.js';
import Product from '../models/productModel.js';
import OrderHistory from '../models/orderHistoryModel.js';

export const checkout = async (req, res) => {
  try {
    
    const userId = req.user._id;
    const { customerName, email, phone, city, state, address, paymentMethod } = req.body;

    if(!userId || !customerName || !email || !phone || !city || !state || !address || !paymentMethod) {
        return res.status(404).json({
            success: false,
            message: 'All input fields are required'
        });
    }

    if(phone.length < 11 || phone.length > 11) {
        return res.status(404).json({
            success: false,
            message: 'Phone number length cannot be less than or more than 11 digits'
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
    
    // check if user's product exist in cart and status = 'pending'
    const carts = await Cart.find({ userId: userId, status: 'pending' });
    
    if (!carts || carts.length === 0) {
        return res.status(404).json({
            success: false,
            message: 'Cart is empty'
        });
    }

    let pendingTotal = 0;
    
    // Loop through cart items
    for (const item of carts) {
      if (item.status === 'pending') {
        pendingTotal += item.total;
      }
    }

    const checkoutData = {
        userId: userId,
        customerName: customerName,
        email: email,
        phone: phone,
        city: city,
        state: state,
        total: pendingTotal,
        address: address,
        paymentMethod: paymentMethod
    }

    const savedOrder = await Order.create([checkoutData]);

    if(!savedOrder) {
        return res.status(400).json({
          success: false,
          message: "Failed to checkout"
        });
    }

    res.status(200).json({
      success: true,
      message: 'Orders fetched',
      pendingTotal: pendingTotal,
      data: carts
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to checkout',
      error: error.message
    });
  }
}

export const getOrderHistory = async (req, res) => {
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
    
    const orders = await Order.find({ userId: userId });
    
    if (!orders || orders.length === 0) {
        return res.status(404).json({
            success: false,
            message: 'You have no orders'
        });
    }

     res.status(200).json({
      success: true,
      data: orders
    });
    
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

export const showAllOrders = async (req, res) => {
  try {

    const orders = await Order.find();
    
    if (!orders || orders.length === 0) {
        return res.status(404).json({
            success: false,
            message: 'No order(s) available'
        });
    }

     res.status(200).json({
      success: true,
      data: orders
    });
    
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

export const getOrderDetails = async (req, res) => {
  try {
    
    const userId = req.user._id;
    const orderId = req.params.id;

    if(!userId || !orderId) {
      return res.status(400).json({
        status: false,
        message: "Order ID is required"
      })
    }
    
    // Check if user exists
    const userFound = await User.findById(userId).select('-password');

    if (!userFound) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const order = await Order.findOne({ orderId: orderId });

    const carts = await Cart.find({ userId: userId, orderId: orderId });
    
    if (!order || order.length === 0) {
        return res.status(404).json({
            success: false,
            message: `Order with ID ${orderId} not found.`
        });
    }

    const cartItems = [];

    for (const item of carts) {

      const product = await Product.findOne({ _id: item.productId });
      
      cartItems.push({
        product: {
        productId: item.productId,
        name: product.name,
        price: item.price,
        quantity: item.quantity,
        total: item.total,
        image: product.images?.[0] || null
      }});
    }

     res.status(200).json({
      success: true,
      cartData: cartItems,
      orderData: order
    });
    
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

export const changeOrderStatus = async (req, res) => {
  try {
    
    const orderId = req.body.orderId;
    const status = req.body.status;
    const note = req.body.note;

    if(!orderId || !status) {
      return res.status(400).json({
        status: false,
        message: "Some input fields are required"
      })
    }
    
    const order = await Order.findOne({ orderId: orderId });

    if(!order) {
      return res.status(404).json({
        status: false,
        message: "Order ID not found"
      })
    }

    const carts = await Cart.find({ orderId: orderId });
                    
    if (!carts || carts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cart is empty'
      });
    }
    
    // Loop through cart items
    for (const item of carts) {
      if (item.status != 'delivered') {
        const updateCart = await Cart.findOneAndUpdate(
          { orderId: orderId },
          { $set: { status: status } },
          { new: true }
        );
      }
    }
    
    // update order records
    const updateOrder = await Order.findOneAndUpdate(
      { orderId: orderId },
      { $set: { status: status } },
      { new: true }
    );
                
    if (!updateOrder) {
      return res.status(400).json({
        success: false,
        message: "Failed to update order status"
      });
    }

    const orderHistoryData = {
      orderId: orderId,
      userId: order.userId,
      status: status,
      note: note
    };

    const saveOrderHistory = await OrderHistory.create([orderHistoryData]);

    if (!saveOrderHistory) {
      return res.status(400).json({
        success: false,
        message: "Failed to save order history"
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order status successfully change'
    });
    
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

export const trackOrderStatus = async (req, res) => {
  try {
    
    const userId = req.user._id;
    const orderId = req.body.orderId;

    if(!orderId || !userId) {
      return res.status(400).json({
        status: false,
        message: "Order ID is required"
      })
    }

    const userData = await User.findOne({ _id: userId });

    if(!userData) {
      return res.status(404).json({
        status: false,
        message: "User not found"
      })
    }
    
    const order = await Order.findOne({ orderId: orderId });

    if(!order) {
      return res.status(404).json({
        status: false,
        message: "Order not found"
      })
    }

    const checkOrderHistory = await OrderHistory.find({ orderId: orderId }).select('-userId -_id -createdAt -updatedAt');

    if (!checkOrderHistory || checkOrderHistory.length === 0) {
      return res.status(400).json({
        success: false,
        message: "You have no order."
      });
    }

    res.status(200).json({
      success: true,
      data: checkOrderHistory
    });
    
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
