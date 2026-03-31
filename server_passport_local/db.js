import mongoose from 'mongoose';
import {dbURL}  from './credentials.js';
import {User, Order, Product} from './models/index.js';

export const connection = await mongoose.connect(dbURL);


export const getProducts = async () => {
    return Product.find({});
}

export const getProductsByName = async (name) => {
    console.log("\nLookup by Product Name: ", name);
    let pname = name?.trim();
    if (!pname)
        return [];

    let result = await Product.find(
        { name: new RegExp(pname, 'i')});
    
        if (result)
            return result;
        else 
            return [];
};

export const getProductsByDesc = async (desc) => {
    console.log("\nLookup by Product Description: ", desc);
    let p_desc = desc?.trim();
    if (!p_desc)
        return [];

    let result = await Product.find(
        { description: new RegExp(p_desc, 'i')});
    
        if (result)
            return result;
        else 
            return [];
};

export const getProductById = async (id) => {
    console.log("\nLook up by Product Id: ",id);

    let result = await Product.findById(id);
    return result;
};

export const getProductsByPriceRange = async (minPrice, maxPrice) => {
    const filter = {};
    console.log("\nLook up products by prices ranging from ", minPrice, " to", maxPrice);
    // build price condition only if needed
    if (minPrice != null || maxPrice != null) {
        filter.price = {};

        if (minPrice != null) {
            filter.price.$gte = minPrice;
        }

        if (maxPrice != null) {
            filter.price.$lte = maxPrice;
        }
    }

    return await Product.find(filter);
};

export const updateOrAddProduct = async (productId, name, desc, price, quantity) => {
    let product = await Product.findById(productId);
    if (product) {
        product.name = name;
        product.description = desc;
        product.price = price;
        product.total_quantity = quantity;
        await product.save();
    } else {
        product = await Product.findOne(
            {name: name, description: desc});
        
        if (!product) {
            const lastProduct = await Product
            .findOne({})
            .sort({ _id: -1 })  
            .lean();

            let newProductId = "p001"; //default starting value

            
            if (lastProduct?._id) {
                const numericPart = parseInt(lastProduct._id.replace("p", ""), 10);
                const nextNumber = numericPart + 1;

                newProductId = `p${String(nextNumber).padStart(3, "0")}`;

                product = await Product.create({
                    _id: newProductId,
                    name: name,
                    description: desc,
                    price: price,
                    total_quantity: quantity
                });
            }
        }
    }

    return product;

}

export const removeProduct = async (productId) => {
    
    let product = await Product.findById(productId);
    if (product) {
        const orders = await Order.find({ product: productId });

        for (const order of orders) {
        await User.updateOne(
            { _id: order.user },
            { $pull: { orders: order._id } }
        );
        }

        await Order.deleteMany({ product: productId });

        
        await Product.findByIdAndDelete(productId);
    }

}

export const getCustomers = async () => {
    return User.find({
        role: "Customer"
    });
};

export const getUsers = async () => {
    return User.find({})
}

export const getCustomerById = async (id) => {
    console.log("\nLook up by Customer Id: ",id);

    let result = await User.findById(id);
    return result;
};


export const updateOrAddUser = async (desc) => {
    
};

export const getOrderById = async (id) => {
    console.log("\nLook up order ", id);
    let result = await Order.findById(id);
    return result;
}

export const updateOrder = async (orderId, new_quantity) => {
    
    let order = await Order.findById(orderId);
    
    if (order) {
        let product = await Product.findById(order.product);
        let user = await User.findById(order.user);
        
        if (new_quantity > product.total_quantity) {
            throw new Error("New quantity is greater than product's current stock.")
        }
        else {
            product.total_quantity += (order.product_quantity - new_quantity)
            order.product_quantity = new_quantity;
            order.total_price = new_quantity*product.price;
            await product.save();
            await order.save();

        }
    }
    return order;
}

export const createOrder = async (productId, quantity, userId) => {
    let product = await Product.findById(productId);
    let user = await User.findById(userId);
    let order = null;
    if (product && user) {

        if (quantity > product.total_quantity) {
            throw new Error("Quantity is greater than product's current stock.")
        }
        product.total_quantity -= quantity;
        await product.save();

        //Finds most recent order in collection
        const lastOrder = await Order
        .findOne({})
        .sort({ _id: -1 }) 
        .lean();

        let newOrderId = "o101"; 

        
        if (lastOrder?._id) {
        const numericPart = parseInt(lastOrder._id.replace("o", ""), 10);
        const nextNumber = numericPart + 1;


        newOrderId = `o${String(nextNumber)}`;
        }

        order = await Order.create({
            _id: newOrderId,
            user: user,
            product: product,
            total_price: product.price*quantity,
            product_quantity: quantity
        });
        
        await User.updateOne(
            {_id: userId},
            { $addToSet: { orders: order._id}}
        )

    }
    return order;
}



export const removeOrder = async (orderId) => {
    let order = await Order.findById(orderId);
    if (order) {
        let product = await Product.findById(order.product);

        product.total_quantity += order.product_quantity;
        
        await product.save();

        await Order.findByIdAndDelete(orderId);
        await User.updateOne(
            {_id: order.user},
            { $pull: { orders: orderId}}
        );
        
    }
    
};