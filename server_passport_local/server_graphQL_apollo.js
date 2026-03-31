// File: server_graphQL_apollo.js
import { GraphQLError } from 'graphql';
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } 
   from '@apollo/server/standalone';

import * as db from './db.js';

export const typeDefs_Queries = `#graphql
    type User {
        _id: String!,
        name: String!,
        role: String!,
        orders: [Order]
    }

    type Product {
        _id: String!,
        name: String!,
        description: String!,
        price: Float!,
        total_quantity: Int!
    }

    type Order {
        _id: String!,
        user: User!,
        product: Product!,
        product_quantity: Int!,
        total_price: Float!
    }

    type Query {
        products: [Product]!
        productsByName(name: String!): [Product]!
        productsByDesc(description: String!): [Product]!
        productsByPriceRange(minPrice: Float, maxPrice: Float): [Product]!
        getProductById(id: String!): Product
        getCustomerById(id: String!): User
        customers: [User]!
        getOrder(id: String!): Order

    }
`

export const typeDefs_Mutations = `#graphql
    type Mutation {
        updateOrAddProduct(productData: 
            AddProductInput!): Product!
        removeProduct(productId: String!): Product
        createOrder(orderData:
            AddOrderInput!): Order
        updateOrder(orderData:
            UpdateOrderInput!): Order!
        removeOrder(orderId: String!): Order
        
    }

    input AddProductInput {
        id: String
        name: String!
        description: String!
        price: Float!
        total_quantity: Int!
    }
    
    input AddOrderInput {
        productId: String!
        quantity: Int!
        userId: String!
    }

    input UpdateOrderInput {
        orderId: String!
        new_quantity: Int!
    }


`

export const resolvers_Queries = {
    Query: {
        products: async (parent, args, context) => {
            const result = await db.getProducts();
            return result;
        },
        productsByName: async (parent, args, context) => {
            console.log("Look up products by name", args.name)
            const result = await db.getProductsByName(args.name);
            return result;
        },

        productsByDesc: async (parent, args, context) => {
            console.log("Look up products by description", args.description)
            const result = await db.getProductsByDesc(args.description);
            return result;
        },

        getProductById: async (parent, args, context) => {
            console.log("Look up product by id", args.id)
            const result = await db.getProductById(args.id);
            return result;
        },
        productsByPriceRange: async (parent, args, context) => {
            console.log("Look up products by price range", args.minPrice, " to", args.maxPrice)
            const result = await db.getProductsByPriceRange(args.minPrice, args.maxPrice);
            return result;
        },

        customers: async (parent, args, context) => {
            const result = await db.getCustomers();
            return result;
        },

        getCustomerById: async (parent, args, context) => {
            console.log("Look up customer by Id", args.id);
            const result = await db.getCustomerById(args.id);
            return result;
        },

        getOrder: async (parent, args, context) => {
            console.log("Look up order ", args.id);
            const result = await db.getOrderById(args.id);
            return result;
        }

    },

    // chain resolver for User -> orders
    User: {
        orders: async (parent, args, context) => {
            console.log(" (2) Parent user id", parent._id, " Args", args);
            const result = await parent.populate("orders");
            return result.orders;
        }
    },

    // Chain resolver for Order -> user & Order -> product
    Order: {
        user: async (parent, args, context) => {
            console.log(" (2) Parent order id for user", parent._id, " Args", args);
            const result = await parent.populate("user");
            return result.user;
        },
        product: async (parent, args, context) => {
            console.log(" (2) Parent order id for product", parent._id, " Args", args);
            const result = await parent.populate("product");
            return result.product;
        }
    }
    
}

// mutation resolvers
export const resolvers_Mutations = {

    Mutation: {

        updateOrAddProduct: async (parent, args, context) => {
            //authenticateUser(context.user);
            

            console.log("Add product args ", args);
            const {productData} = args;

            const result = await db.updateOrAddProduct(
                productData.id,
                productData.name,
                productData.description,
                productData.price,
                productData.total_quantity
            );
            return result;
        },

        removeProduct: async (parent, args, context) => {
            //authenticateUser(context.user);

            const {productId} = args;
            console.log("Remove product id", productId)
            await db.removeProduct(productId);
        },

        createOrder: async (parent, args, context) => {
            //verifyUser(context.user);

            console.log("Add order args", args);
            const {orderData} = args;

            const result = await db.createOrder(
                orderData.productId,
                orderData.quantity,
                orderData.userId
            );

            return result;

        },

        updateOrder: async (parent, args, context) => {
            //verifyUser(context.user);
            console.log("update order args", args);
            const {orderData} = args;

            const result = await db.updateOrder(
                orderData.orderId,
                orderData.new_quantity
            );

            return result;
        },

        removeOrder: async (parent, args, context) => {
            //verifyUser(context.user);
            const {orderId} = args;
            console.log("Remove order id", orderId)
            await db.removeOrder(orderId);
        }
    }
}


const server = new ApolloServer(
  {typeDefs: [typeDefs_Queries, typeDefs_Mutations], 
   resolvers: [resolvers_Queries, resolvers_Mutations]});


const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
});

console.log(`🚀  Server ready at: ${url}`);
 
