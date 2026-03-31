// File: User.js

import mongoose from 'mongoose';
const Schema = mongoose.Schema;

//import {dbURL} from "./credentials.js";

let connection = null;
let model = null;

const userSchema = new Schema({
  _id: String,
    
  /**
   * _id: {
    type: String,
    unique: true,
    required: true
  },
   */
  name: String,
  username: String,
  password: String,
  role: {
    type: String,
    enum: ['Customer', 'Admin'],
    default: 'Customer'
  },
  orders: [
    {
      type: String,
      ref: "Order"
    }
  ]
  /**
   * orders: [
    {
      type: Schema.Types.ObjectId,
      ref: "Order"
    }
  ]
   */

}, {collection : 'users_ms'});

export const User = mongoose.model(
  "User", userSchema);

// helper function
/**
 * 
 * const createProduct = async function(id, name, username, password, role) {
    return Product.create({
        _id: id,
        name: name,
        username: 
        password: description,
        price: price,
        total_quantity: total_quantity
    });
};

export {Product, createProduct}
 */


/**
 * export default function getModel () {
  if (connection == null) {
    console.log("Creating connection and model...");
    connection =   mongoose.createConnection(dbURL);
    model = connection.model("User", userSchema);
  };
  return model;
};
 * 
 */
