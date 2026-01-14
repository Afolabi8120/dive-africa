import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

const secretKey = process.env.JWT_SECRET;

export const protect = async (req, res, next) => {
    try {
        let token;
    
        if(req.cookies.accessToken){
            token = req.cookies.accessToken;
        }
        
        else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if(!token) {
            return res.status(401).json({ 
                success: false, 
                message: "Access token not provided. Please Login." 
            });
        }

        const decoded = jwt.verify(token, secretKey);
        const user = await User.findById(decoded.userId);

        if(!user) {
            return res.status(404).json({ 
                success: false, 
                message: "User not found" 
            });
        }

        req.user = user;   
        next();

    } catch (err) {
        console.error('Protect middleware error:', err);
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken');
        return res.status(401).json({ 
            success: false, 
            message: "Not authorized, token failed" 
        });
    }
}

export const authorize = (...roles) => {
    return (req, res, next) => {

        if(!req.user) {
            return res.status(401).json({
                success: false,
                message: "Not authorized"
            });
        }

        if(!roles.includes(req.user.userType)) {
            return res.status(403).json({ 
                success: false, 
                message: "You are not authorized to access this route" 
            });
        }
        
        next();
    }
}

