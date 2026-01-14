import mongoose from 'mongoose';

// Stores metadata with each image
const imageSchema = new mongoose.Schema({
  url: {
    type: String,
    required: [true, 'Image URL is required'],
    validate: {
      validator: function(url) {
        return url.startsWith('/uploads/') || 
               url.startsWith('http') || 
               url.startsWith('data:image');
      },
      message: 'Invalid image URL format'
    }
  },
  alt: {
    type: String,
    default: '',
    maxlength: [125, 'Alt text cannot exceed 125 characters']
  },
  isPrimary: {
    type: Boolean,
    default: false
  },
  filename: {
    type: String,
    required: true
  },
  order: {
    type: Number,
    default: 0
  }
});

// Create the product schema
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Product name is required"],
        trim: true,
        unique: true,
    },
    code: {
        type: String,
        required: [true, "Product code is required"],
        unique: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, "Category is required"]
    },
    price: {
        type: Number,
        required: [true, "Price is required"],
        min: [0, "Price cannot be less than zero"]
    },
    stock: {
        type: Number,
        required: [true, "Stock is required"],
        min: [0, "Stock cannot be less than zero"]
    },
    description: {
        type: String,
        required: [true, "Description is required"],
    },
    images: [imageSchema],
    status: {
        type: Boolean,
        enum: [0, 1],
        default: 1
    },
},
{
    timestamps: true
});

// Create the Product model
const Product = mongoose.model('Product', productSchema);

export default Product;
