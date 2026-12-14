import mongoose from 'mongoose';

export const connectDB = async ()=>{
    try{
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB is connected: ${conn.connection.host}`);

        // Drop legacy bad unique index on embedded order item SKU (causes E11000 when sku is "").
        try {
            await conn.connection.db.collection('orders').dropIndex('items.sku_1');
            console.log('Dropped legacy index: orders.items.sku_1');
        } catch (e) {
            if (e?.codeName !== 'IndexNotFound' && e?.code !== 27) {
                console.log('Index cleanup note:', e.message);
            }
        }
    }catch(error){
        console.log('MongoDB connection error:', error);
    }
}