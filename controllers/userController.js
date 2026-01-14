import User from '../models/userModel.js'; 
import bcrypt from 'bcryptjs';

const secretKey = process.env.JWT_SECRET;

// image upload
// var storage = multer.diskStorage({
//     destination: function(req, file, cb) {
//         cb(null, "./uploads/users");
//     },
//     filename: function(req, file, cb) {
//         cb(null, file.fieldname + "_" + Date.now() + "_" + file.originalname);
//     },
// });

// var upload = multer({
//     storage: storage,
// }).single("image");

// Get all users
export const getAllUsers = async (req, res) => {

    try {
        
        const users = await User.find({ userType: 'user' }).select('-password');
        
        if (!users) {
            return res.status(404).json({ success: false, message: 'No user found' });
        }
        
        return res.status(200).json({
            success: true,
            users
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: `Error fetching users data. ${error.message}` });
    }
};

// Get single users
export const getSingleUser = async (req, res) => {

    try {

        const id = req.params.id;

        const user = await User.findById([id]).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'No user found' });
        }
        
        return res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: `Error fetching all users data. ${error.message}` });
    }
};

// User change password
export const changePassword = async (req, res) => {
    try{
        
        const { old_password, new_password, c_new_password } = req.body;
        const userData = req.user;

        //Input validation
        if (!old_password || !new_password || !c_new_password) {
            return res.status(400).json({ success: false, message: 'All input fields are required' });
        }

        if (old_password.length <= 6 || new_password.length <= 6 || c_new_password.length <= 6) {
            return res.status(400).json({ success: false, message: 'Password should be more than 6 characters.' });
        }

        if (new_password != c_new_password) {
            return res.status(400).json({ success: false, message: 'Both password do not match' });
        }

        const user = await User.findById([userData._id]);

        // Check if user ID exists
        if(!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(old_password, user.password); // Compare hashed password

        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Old password is incorrect.' });
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(new_password, 10);

        if(hashedPassword) {
            user.password = hashedPassword;
            user.save();

            return res.status(200).json({ success: true, message: 'Password successfully changed' });
        }

    } catch (error) {
        return res.status(500).json({ success: false, message: `Error changing user password. ${error.message}` });
    }
};

// Get current logged in user
export const getUserProfile = async (req, res) => {

    try {

        const userData = req.user;

        const user = await User.findById([userData._id]).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'No user found' });
        }

        return res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: `Error fetching logged in user data. ${error.message}` });
    }
};

// Edit Profile
export const editProfile = async (req, res) => {
    try {
        const userData = req.user;
        const { firstname, lastname, email, phoneNumber } = req.body;

        // Input validation - check for empty strings too
        if (!firstname || !lastname || !email || !phoneNumber) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required' 
            });
        }

        // Check for empty strings after trimming
        if (firstname.trim() === '' || lastname.trim() === '' || email.trim() === '' || phoneNumber.trim() === '') {
            return res.status(400).json({ 
                success: false, 
                message: 'Fields cannot be empty or contain only spaces' 
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide a valid email address' 
            });
        }

        // Check if email already exists (excluding current user)
        const existingEmail = await User.findOne({ 
            email: email, 
            _id: { $ne: userData._id } 
        });
        
        if (existingEmail) {
            return res.status(409).json({ 
                success: false, 
                message: 'Email already exists' 
            });
        }

        const user = await User.findById(userData._id).select('-password');
        
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        const updateData = {
            firstname: firstname.trim(),
            lastname: lastname.trim(),
            email: email.trim(),
            phoneNumber: phoneNumber.trim()
        };

        const updatedUser = await User.findByIdAndUpdate(
            userData._id, 
            updateData, 
            { 
                new: true, 
                runValidators: true 
            }
        ).select('-password');

        if (!updatedUser) {
            return res.status(400).json({ 
                success: false, 
                message: 'Failed to update profile' 
            });
        }

        return res.status(200).json({ 
            success: true, 
            message: 'Profile updated successfully', 
            user: updatedUser
        });

    } catch (error) {
        return res.status(500).json({ 
            success: false, 
            message: `Failed to edit profile. ${error.message}` 
        });
    }
};

// upload profile image
export const uploadProfile = async (req, res) => {

    try {

        const userData = req.user;
        const picture = req.file.filename;

        // Input validation
        if (!picture) {
            return res.status(400).json({ success: false, message: 'Please select a photo.' });
        }

        const user = await User.findById([userData._id]).select('-password');

        // Check if user ID exists
        if(!user) {
            return res.status(400).json({ success: false, message: 'User not found' });
        }

        const updatedData = await User.findByIdAndUpdate(userData._id, { image: picture }, {new: true, runValidators: true });

        if(!updatedData) {
            return res.status(400).json({ success: false, message: 'Failed to change profile photo.' });
        }

        return res.status(200).json({ success: true, message: 'Profile photo changed successfully.' });

    } catch (err) {
        return res.status(500).json({ success: false, message: `Cannot proceed to change profile photo. ${error.message}` });
    }
};
