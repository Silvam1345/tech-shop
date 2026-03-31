import fs from 'node:fs';

import { MongoClient, ServerApiVersion } 
  from "mongodb";

import {dbURL}  from "./credentials.js";

const client = new MongoClient(dbURL, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

let result;

//populate the JSON data into the respective MongoDB collections

const pJsonData = fs.readFileSync('products.json');
const productData = JSON.parse(pJsonData);
console.log("Read", productData.length, "products");

const productsCollection = client.db("cs602_term_project_ms").collection("products_ms");
await productsCollection.deleteMany({});
result = await productsCollection.insertMany(productData);
console.log('Inserted Ids:', result.insertedIds);


const uJsonData = fs.readFileSync('users.json');
const userData = JSON.parse(uJsonData);
console.log("Read", userData.length, "users");

const usersCollection = client.db("cs602_term_project_ms").collection("users_ms");
await usersCollection.deleteMany({});
result = await usersCollection.insertMany(userData);
console.log('Inserted Ids:', result.insertedIds);


const oJsonData = fs.readFileSync('orders.json');
const orderData = JSON.parse(oJsonData);
console.log("Read", orderData.length, "orders");

const ordersCollection = client.db("cs602_term_project_ms").collection("orders_ms");
await ordersCollection.deleteMany({});
result = await ordersCollection.insertMany(orderData);
console.log('Inserted Ids:', result.insertedIds);


await client.close();