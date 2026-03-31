import * as clientDB from './clientDB.js';

let result;

// Query Tests
console.log("\nQuery customer by ID - w/ order info");
result = await clientDB.getCustomerById("u002");
console.log(JSON.stringify(result, null, 2));

console.log("\nQuery products by name");
result = await clientDB.getProductsByName("key");
console.log(JSON.stringify(result, null, 2));

console.log("\nQuery products by desc");
result = await clientDB.getProductsByDesc("battery");
console.log(JSON.stringify(result, null, 2));

console.log("\nQuery products by price range");
result = await clientDB.getProductsByPriceRange(25.00, 75.99);
console.log(JSON.stringify(result, null, 2));

console.log("\nQuery products by price range");
result = await clientDB.getProductsByPriceRange(25.00);
console.log(JSON.stringify(result, null, 2));

result = await clientDB.getProductsByPriceRange(75.99);
console.log(JSON.stringify(result, null, 2));

result = await clientDB.getProductsByPriceRange();
console.log(JSON.stringify(result, null, 2));

console.log("\nQuery order by ID - w/ customer and product info");
result = await clientDB.getOrderById("o105");
console.log(JSON.stringify(result, null, 2));

console.log("----------------------------------");

// Mutation Tests
console.log("\nCreate new Product");
result = await clientDB.createProduct("Test Product", "Test description", 15.99, 25);
console.log(JSON.stringify(result, null, 2));

console.log("\nCreate new Product");
result = await clientDB.createProduct("Ethernet Cable", "New cable on sale", 7.99, 30);
console.log(JSON.stringify(result, null, 2));

// Check that product is added
console.log("\nQuery Product by ID");
result = await clientDB.getProductById("p011");
console.log(JSON.stringify(result, null, 2));

console.log("\nUpdate Product");
result = await clientDB.updateProduct("p011","Test Product v2", "New test description", 30.99, 40);
console.log(JSON.stringify(result, null, 2));

console.log("\nremove Product");
result = await clientDB.removeProduct("p011");
console.log(JSON.stringify(result, null, 2));

// Check that the product is removed
console.log("\nQuery Product by ID");
result = await clientDB.getProductById("p011");
console.log(JSON.stringify(result, null, 2));

console.log("----------------------------------");

console.log("\nCreate new Order");
result = await clientDB.createOrder("p012", 4, "u001");
console.log(JSON.stringify(result, null, 2));

// Verify customer has new order added
console.log("\nQuery customer by ID - w/ order info");
result = await clientDB.getCustomerById("u001");
console.log(JSON.stringify(result, null, 2));

console.log("\nUpdate Order");
result = await clientDB.updateOrder("o106", 7);
console.log(JSON.stringify(result, null, 2));

// Verify order is updated
console.log("\nQuery customer by ID - w/ order info");
result = await clientDB.getCustomerById("u001");
console.log(JSON.stringify(result, null, 2));

console.log("----------------------------------");

// Verify backlog orders not allowed
console.log("\nCreate new Order");
try {
    result = await clientDB.createOrder("p012", 34, "u002");
} catch(err) {
    console.log("Error: Quantity is greater than product's current stock.");
}

console.log("\nCreate new Order");
result = await clientDB.createOrder("p012", 6, "u002");
console.log(JSON.stringify(result, null, 2));

console.log("\nQuery customer by ID - w/ order info");
result = await clientDB.getCustomerById("u002");
console.log(JSON.stringify(result, null, 2));

console.log("\nremove Order");
result = await clientDB.removeOrder("o107");
console.log(JSON.stringify(result, null, 2));

//Verify order removed from customer's orders list
console.log("\nQuery customer by ID - w/ order info");
result = await clientDB.getCustomerById("u002");
console.log(JSON.stringify(result, null, 2));


//Verify product quantity is updated
console.log("\nQuery Product by ID");
result = await clientDB.getProductById("p012");
console.log(JSON.stringify(result, null, 2));

console.log("----------------------------------");


console.log("\nCreate new Order");
result = await clientDB.createOrder("p012", 8, "u002");
console.log(JSON.stringify(result, null, 2));

console.log("\nQuery customer by ID - w/ order info");
result = await clientDB.getCustomerById("u002");
console.log(JSON.stringify(result, null, 2));


console.log("\nremove Product");
result = await clientDB.removeProduct("p012");
console.log(JSON.stringify(result, null, 2));

console.log("\nQuery Product by ID");
result = await clientDB.getProductById("p012");
console.log(JSON.stringify(result, null, 2));

// Verify Orders removed from customers' order list

console.log("\nQuery customer by ID - w/ order info");
result = await clientDB.getCustomerById("u001");
console.log(JSON.stringify(result, null, 2));

console.log("\nQuery customer by ID - w/ order info");
result = await clientDB.getCustomerById("u002");
console.log(JSON.stringify(result, null, 2));

console.log("\nQuery order by ID - w/ customer and product info");
result = await clientDB.getOrderById("o106");
console.log(JSON.stringify(result, null, 2));


clientDB.client.clearStore();