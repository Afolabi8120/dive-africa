import mongoose from 'mongoose';

// User types
const userTypes = ['admin', 'user'];

// Create the user schema
const userSchema = new mongoose.Schema({
    firstname: {
        type: String,
        required: [true, "First name is required"]
    },
    lastname: {
        type: String,
        required: [true, "Last name is required"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        match: /.+\@.+\..+/,
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: 6,
    },
    userType: {
        type: String,
        required: true,
        enum: userTypes,
    },
    phoneNumber: {
        type: String,
        required: [true, "Phone No is required"]
    },
    image: {
        type: String,
        required: false
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'disabled', 'pending'],
        default: 'pending'
    },
    refreshToken : {
        type : String,
        default : ""
    },
    resetPasswordToken: {
        type: String
    },
    resetPasswordExpires: {
        type: Date
    }
},
{
    timestamps: true
});

// Create the User model
const User = mongoose.model('User', userSchema);

export default User;
