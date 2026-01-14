import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import { connectToDatabase } from './config/db.js';
import cors from 'cors';
import bodyParser from 'body-parser';
import rateLimit from 'express-rate-limit';
import authRouter from './routes/authRoute.js';
import adminRouter from './routes/adminRoute.js';
import userRouter from './routes/userRoute.js';
import productRouter from './routes/productRoute.js';
import categoryRouter from './routes/categoryRoute.js';
import helmet from 'helmet';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.PORT || 3000;

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many requests, please try again later.",
    headers: true,
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use(cors());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use(express.static('public'));

app.use(
    session({
        secret: process.env.JWT_SECRET,
        saveUninitialize: true,
        resave: false,
    })
);

// Routes
app.use('/auth', authRouter);
app.use('/admin', adminRouter);
app.use('/users', userRouter);
app.use('/products', productRouter);
app.use('/category', categoryRouter);

app.get('/', (req, res) => {
    res.send("<h1>Welcome to Dive Africa BE Capstone Project</h1>");
});

app.listen(PORT, () => {
    connectToDatabase();
    console.log(`Server is running on port ${PORT}`);
});
