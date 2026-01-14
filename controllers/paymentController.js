import dotenv from 'dotenv';
import Order from '../models/orderModel.js';
import User from '../models/userModel.js';
import Cart from '../models/cartModel.js';
import { generateTransactionID } from '../utils/globalFunction.js';
import axios from 'axios';

dotenv.config();

const SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

// init transaction
export const initializeTransaction = async (req, res) => {

    try {

        const userData = req.user;
        
        // Validate userData
        if (!userData) {
            return res.status(400).json({ 
                success: false,
                message: 'User ID is required' 
            });
        }

        const user = await User.findById([userData._id]);
        
        if (!user) {
            return res.status(404).json({ 
                success: false,
                message: 'User not found' 
            });
        }

        // check if user's product exist in cart and status = 'pending'
        const carts = await Cart.find({ userId: userData._id, status: 'pending' });
            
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

        const date = new Date();
        const year = date.getFullYear().toString().slice(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const transactionId = generateTransactionID();
        const reference = `ORD-${year}${month}${day}-${transactionId}`; // Generate a unique transaction reference

        const response = await axios.post(
        'https://api.paystack.co/transaction/initialize',
        {
            first_name: userData.firstname, // User's first name
            last_name: userData.lastname, // User's last name
            email: userData.email, // User's email
            reference: reference, // Unique reference for the transaction
            amount: pendingTotal * 100, // Amount in kobo (10000000 kobo = 100000 NGN)
            currency: 'NGN',
            callback_url: 'http://localhost:5000/users/payment/verify/' + reference, // URL to redirect after payment
            metadata: {
                custom_fields: [
                    {
                        display_name: userData.firstname + " " + userData.lastname,
                        variable_name: userData.firstname + " " + userData.lastname,
                        value: pendingTotal * 100, 
                    },
                ],
                },
                description: `Payment for Order: ${reference}`,
                channels: ['card', 'bank', 'qr'], // Payment channels
            },
            {
                headers: {
                    Authorization: `Bearer ${SECRET_KEY}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        if(!response.data || !response.data.status) {
            return res.status(500).json({ 
                success: false,
                message: 'Failed to initialize transaction' 
            });
        }

        console.log('Authorization URL:', response.data.data.authorization_url);
        // return res.json( { authorization_url: response.data.data.authorization_url });
        res.redirect(response.data.data.authorization_url)
  } catch (error) {
    return res.status(500).json({ 
        status: false,
        message:   `Failed to Initialize transaction. ${error.message}`
    });
  }
};

// verify transaction
export const verifyTransaction = async (req, res) => {

    try {

        const { reference } = req.params;
        
        if (!reference) {
            return res.status(400).json({ 
                success: false,
                message: 'Transaction reference is required' 
            });
        }

        const ref = reference;
        
        const response = await axios.get(
            `https://api.paystack.co/transaction/verify/${ref.toString()}`,
            {
                headers: {
                    Authorization: `Bearer ${SECRET_KEY}`
                },
            }
        );

        const transactionData = response.data.data;

        if (transactionData.status !== 'success') {
            return res.status(400).json({
                success: false,
                message: 'Transaction verification failed',
                data: transactionData
            });
        }

        if (transactionData.status === 'success') {

            const userEmail = transactionData.customer.email;

            const user = await User.findOne({ email: userEmail });

            if (!userEmail) {
                return res.status(400).json({
                    success: false,
                    message: "User email not found"
                });
            }

            const carts = await Cart.find({ userId: user._id, status: 'pending' });
                
            if (!carts || carts.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Cart is empty'
                });
            }

            // Loop through cart items
            for (const item of carts) {
                if (item.status === 'pending') {
                    const updateCart = await Cart.findOneAndUpdate(
                        { userId: user._id, status: 'pending' },
                        { $set: { orderId: ref, status: 'processing' } },
                        { new: true }
                    );
                }
            }

            // update order records
            const updateOrder = await Order.findOneAndUpdate(
                { userId: user._id, orderId: null },
                { $set: { orderId: ref, paymentStatus: 'paid' } },
                { new: true }
            );
            
            if (!updateOrder) {
                return res.status(400).json({
                    success: false,
                    message: "Failed to update order status"
                });
            }

            res.status(200).json({
                success: true,
                message: 'Payment successful',
                data: transactionData
            });
        }

        console.log('Verification successful:', response.data);
  } catch (error) {
    return res.status(500).json({ 
        status: false,
        message:   `Failed to verify transaction. ${error.message}`
    });
  }

};

export const verifyReference = async (req, res) => {

    try {

        const { reference } = req.params;
        
        if (!reference) {
            return res.status(400).json({ 
                success: false,
                message: 'Transaction reference is required' 
            });
        }

        const ref = reference;
        const response = await axios.get(
            `https://api.paystack.co/transaction/verify/${ref.toString()}`,
            {
                headers: {
                    Authorization: `Bearer ${SECRET_KEY}`
                },
            }
        );

        const transactionData = response.data.data;

        if (transactionData.status !== 'success') {
            return res.status(400).json({
                success: false,
                message: 'Transaction verification failed',
                data: transactionData
            });
        }

        if (transactionData.status === 'success') {
            res.status(200).json({
                success: true,
                message: 'Payment successful',
                data: transactionData
            });
        }

        console.log('Verification successful:', response.data);
  } catch (error) {
    return res.status(500).json({ 
        status: false,
        message:   `Failed to verify transaction. ${error.message}`
    });
  }

};

