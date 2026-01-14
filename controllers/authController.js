import User from '../models/userModel.js'; 
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { generateAccessToken, generateToken, verifyEmailTemplate, sendResetMail, sendVerificationMail, sendActivationMail } from '../utils/globalFunction.js';

const secretKey = process.env.JWT_SECRET;
const tokenExpiry = process.env.JWT_EXPIRATION; 

// Register a new user
export const register = async (req, res) => {
    try{

        const { firstname, lastname, password, email, phoneNumber } = req.body;

        // Input validation
        if (!firstname || !lastname || !password || !email || !phoneNumber) {
            return res.status(400).json({ success: false, message: 'All input fields are required' });
        }

        if (password.length <= 6) {
            return res.status(400).json({ success: false, message: 'Password should be more than 6 characters' });
        }

        const checkEmail = await User.findOne({ email });

        // Check if email already exists
        if(checkEmail) {
            return res.status(400).json({ success: false, message: 'Email address already in use' });
        }

        const checkPhone = await User.findOne({ phoneNumber });

        // Check if phone number already exists
        if(checkPhone) {
            return res.status(400).json({ success: false, message: 'Phone number already in use' });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = {
            firstname: firstname,
            lastname: lastname,
            password: hashedPassword,
            email: email,
            userType: "user",
            phoneNumber: phoneNumber
        };

        const savedUser = await User.create([newUser]);

        if(!savedUser) {
            return res.status(400).json({ success: false, message: 'Failed to create account' });
        }

        const user = await User.findOne({ email: email }); // Find user by email

        const activationToken = generateToken();

        // Set token and expiry 
        user.resetPasswordToken = activationToken;
        user.resetPasswordExpires = Date.now() + 20 * 60 * 1000; // 20 minutes
        await user.save();

        // const VerifyEmailUrl = `${process.env.FRONTEND_URL}/auth/verify-account/${activationToken}`;
        // console.log(VerifyEmailUrl);
        // const verifyEmail = await sendEmail({
        //     sendTo : email,
        //     subject : "Verify email from Food Order",
        //     html : verifyEmailTemplate({
        //         firstname: user.firstname,
        //         url : VerifyEmailUrl
        //     })
        // });

        return res.status(200).json({ success: true, message: 'Account created!.' });
        
    } catch (error) {
        return res.status(500).json({ success: false, message: `Error registering user. ${error.message}` });
    }
};

// User login
export const login = async (req, res) => {

    try {
        const { email, password } = req.body;

        // Input validation
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email address and password are required.' });
        }

        const user = await User.findOne({ email: email }); // Find user by email
        
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid email address or password.' });
        }

        if (user.status == 'inactive') {
            return res.status(400).json({ success: false, message: 'Your account has not been active for some time now, please check your mail for a link to activate your account.' });
        }

        if (user.status == 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Your account is yet to be verified, please check your mail for a verification link.'
            });
        }

        if (user.status == 'disabled') {
            return res.status(400).json({
                success: false,
                error: 'Your account have been disabled, please contact the admin.'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password); // Compare hashed password

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email address or password'
            });
        }

        // generate access and refresh token
        const accessToken = generateAccessToken(user._id, user.userType, secretKey, tokenExpiry);
        const refreshToken = generateAccessToken(user._id, user.userType, secretKey, '7d');

        const cookiesOption = {
            httpOnly : true,
            secure : true,
            sameSite : "strict",
            maxAge: 24 * 60 * 60 * 1000,
            path: '/'
        }

        // Update the token in the database
        const updateRefreshTokenUser = await User.findByIdAndUpdate(
            user._id,
            { refreshToken : refreshToken },
            { new: true }
        );
        
        // Set Cookie
        res.cookie('accessToken', accessToken, cookiesOption);
        res.cookie('refreshToken', refreshToken, cookiesOption);

        if(user.userType === 'admin'){
            return res.status(200).json({
                success: true,
                message: 'Admin logged in'
            });
        }else{
            return res.status(200).json({
                success: true,
                message: 'User logged in'
            });
        }

    } catch (err) {
        return res.status(200).json({
            success: false,
            message: `Error logging in. ${err.message}`
        });
    }
};

// User logout
export const logout = async (req, res, next) => {

    try {

        const userID = req.user._id;
        
        const cookiesOption = {
            httpOnly : true,
            secure : true,
            sameSite : "strict",
            path: '/'
        }

        res.clearCookie("accessToken",cookiesOption)
        res.clearCookie("refreshToken",cookiesOption)

        const removeRefreshToken = await User.findByIdAndUpdate(userID,{
            refresh_token : ""
        })

        return res.status(200).json({
            success: true,
            message: 'Logout successful'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Error logging out. ${err.message}`
        });
    }
};

// Forgot password
export const forgotPassword = async (req, res) => {

    try {
        const { email } = req.body;

        // Input validation
        if (!email) {
            return res.status(400).json({ 
                success: false,
                message: 'Email address is required.' 
            });
        }

        const user = await User.findOne({ email }); // Find user by email

        if (!user) {
            return res.status(400).json({ 
                success: false,
                message: 'Invalid email address provided.' 
            });
        }

        //send mail to user
        const resetToken = generateToken();

        // Set token and expiry time and update in database 
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
        await user.save();

        //const resetLink = `http://localhost:5000//auth/reset-password/${resetToken}`;

        res.status(200).json({ success: true, message: 'Password reset email sent' });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Error sending forget password mail. ${error.message}`
        });
    }
};

// reset password
export const resetPassword = async (req, res) => {

    try {

        const { token } = req.params;
        const { password } = req.body;

        const user = await User.findOne({ 
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() } 
        });

        if (!user) {
            return res.status(400).json({ 
                success: false,
                message: 'Token is invalid or has expired, request for a new link.' 
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Update user password and clear reset token
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.status(200).json({ success: true, message: 'Password has been reset successfully!' });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Error resetting user password. ${err.message}`
        });
    }
};

// verify account
export const verifyAccount = async (req, res) => {

    try {

        const { token } = req.params;

        const user = await User.findOne({ 
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() } 
        });

        if (!user) {
            return res.status(400).json({ 
                success: false,
                message: 'Token is invalid or has expired.' 
            });
        }

        // Update user status and clear reset token
        user.status = "active";
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.status(200).json({ 
            success: true,
            message: 'Account has been successfully verified!' 
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Error verifying user's account. ${err.message}`
        });
    }
};

