// File: Order.js

import mongoose from 'mongoose';
const Schema = mongoose.Schema;


const orderSchema = new Schema({
  _id: String,
  user: {
    type: String,
    ref: "User"
  },
  /**
   * _id: {
    type: String,
    unique: true,
    required: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
   */
  product: {
    type: String,
    ref: "Product"
  },
  product_quantity: Number,
  total_price: Number
  
}, {collection : 'orders_ms'});

export const Order = mongoose.model(
    "Order", orderSchema);