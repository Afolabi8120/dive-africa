import crypto from 'crypto';
import jwt from 'jsonwebtoken';

// Generate a unique transaction ID using current timestamp and random string
export const generateTransactionID = () => {
    const timestamp = Date.now().toString(36); // Convert current timestamp to base-36
    const randomPart = Math.random().toString(36).substring(2, 10); // Generate a random string in base-36
    return `${timestamp}${randomPart}`; // Combine both parts
}

// Access Token
export const generateAccessToken = (userId, userType, secretKey, tokenExpiry) => {
    const payload = {
        userId: userId,
        userType: userType
    };

    const token = jwt.sign(payload, secretKey, { expiresIn: tokenExpiry });

    return token;
}

// Generate OTP
export const generatedOtp = ()=>{
    return Math.floor(Math.random() * 900000) + 100000  /// 100000 to 999999
}

// Generate a random token for password reset, account verification, or activation
export const generateToken = () => {
    const token = crypto.randomBytes(30).toString('hex');

    return token;
}

// send reset password mail
export const sendResetMail = (to, from, resetLink) => {
    const mailData = {
        to: to,
        from: from,
        subject: 'Password Reset Request',
        text: `You are receiving this because you requested to reset your password.\n\n
                Please click the link or paste it into a web browser to complete the process
                \n\n
                ${resetLink}\n\n
                If you did not request this, please ignore this email and your password will remain unchanged.\n`,
    }

    return mailData;
}

// send verification mail
export const sendVerificationMail = (to, from, verificationLink) => {
    const mailData = {
        to: to,
        from: from,
        subject: 'Account Verification Request',
        text: `You are receiving this mail so as to verify your account.\n
                Please click the link below or paste it into a web browser to complete the process
                \n
                ${verificationLink}\n`,
    }

    return mailData;
}

// send activation mail
export const sendActivationMail = (to, from, activationLink) => {
    const mailData = {
        to: to,
        from: from,
        subject: 'Account Activation Request',
        text: `You are receiving this mail so as to activate your account.\n
                Please click the link below or paste it into a web browser to complete the process
                \n
                ${activationLink}\n
                We are glad to have you back!`,
    }

    return mailData;
}

export const verifyEmailTemplate = ({firstname,url})=>{
    return`
        <!DOCTYPE html>
        <head></head>
        <body>
        <p>Dear ${firstname},</p>    
        <p>Thank you for registering with Food Order.You are receiving this mail so as to verify your account.\n
        Please click the link below or paste it into a web browser to complete the process
        \n</p>   
        <a href="${url}" style="color:black;background :orange;margin-top : 10px,padding:20px,display:block">
            Verify Email
        </a>
        </body>
        </html>
        `;
}

