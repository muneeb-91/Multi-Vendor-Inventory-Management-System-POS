import 'express-async-error';
import express from 'express';
import dotenv from 'dotenv';
import { errorHandler } from './handlers/errorHandler.js';
import { connectDB } from './lib/db.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';

// import for routes;
import userRoutes from './routes/user.routes.js';
import vendorRoutes from './routes/vendor.routes.js';
import productRoutes from './routes/product.routes.js';
import supplierRoutes from './routes/supplier.routes.js';
import categoryRoutes from './routes/category.routes.js';
import managerRoutes from './routes/manager.routes.js';
import orderRoutes from './routes/order.routes.js';
import purchaseRoutes from './routes/purchase.routes.js';
import reportRoutes from './routes/report.routes.js';
import expenseRoutes from './routes/expense.routes.js';
import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/auth.routes.js';

dotenv.config();
const port = process.env.PORT || 3000;

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}))

// routes
app.use('/api/user', userRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/product', productRoutes);
app.use('/api/supplier', supplierRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/manager', managerRoutes);
app.use('/api/order', orderRoutes);
app.use('/api/purchase', purchaseRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/expense', expenseRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);

app.use(errorHandler);

app.listen(port, ()=>{
    console.log(`Server is running on port ${port}`);
    connectDB();
});