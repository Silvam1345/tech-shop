// File: Product.js

import mongoose from 'mongoose';
const Schema = mongoose.Schema;


const productSchema = new Schema({
  _id: String,
  /**
   * _id: {
    type: String,
    unique: true,
    required: true
  },
   */
  name: String,
  description: String,
  price: Number,
  total_quantity: Number
}, {collection : 'products_ms'});

export const Product = mongoose.model(
    "Product", productSchema);


// helper function
/**
 * const createProduct = async function(id, name, description, price, total_quantity) {
    return Product.create({
        _id: id,
        name: name,
        description: description,
        price: price,
        total_quantity: total_quantity
    });
};

export {Product, createProduct}
 * 
 */
