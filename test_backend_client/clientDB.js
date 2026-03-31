import { createHttpLink, ApolloClient, InMemoryCache, gql } 
 from "@apollo/client/core/index.js";

const baseServerURL = "http://localhost:4000";

const httpLink = createHttpLink({

 uri: baseServerURL,

});

export const client = new ApolloClient({
 link: httpLink,
 cache: new InMemoryCache(),
 defaultOptions: {
   query: {
   fetchPolicy: 'network-only',
  }
 }

});

// Query Tests

export const getCustomers = async () => {
    console.log("\nQuery customers");
    const QUERY_GET_CUSTOMERS = 
    `query Customers {
        customers {
            _id
            name
            role
            orders {
                _id
                product {
                    _id
                    name
                    total_quantity
                }
                product_quantity
                total_price
            }
        }
    }`;

    const result = await client.query({
        query: gql(QUERY_GET_CUSTOMERS)
    });

    return result.data;

}

export const getCustomerById = async (id) => {
    console.log("\nQuery customer by id ", id);
    const QUERY_GET_CUSTOMER_BY_ID = 
    `query ExampleQuery($getCustomerByIdId: String!) {
        getCustomerById(id: $getCustomerByIdId) {
            _id
            name
            orders {
                _id
                product {
                    _id
                    name
                }
                product_quantity
                total_price
            }
        }
    }`;

    const result = await client.query({
        query: gql(QUERY_GET_CUSTOMER_BY_ID),
        variables: {getCustomerByIdId: id}
    });

    return result.data;
}

export const getProducts = async () => {
    const QUERY_GET_PRODUCTS = 
    `query Products {
        products {
            _id
            name
            description
            price
            total_quantity
        }
    }
    `
    const result = await client.query({
        query: gql(QUERY_GET_PRODUCTS)
    });

    return result.data;

}

export const getProductsByName = async (name) => {
    const QUERY_GET_PRODUCTS_BY_NAME = 
    `query ExampleQuery($name: String!) {
        productsByName(name: $name) {
            _id
            name
            description
            price
            total_quantity
        }
    }`;

    const result = await client.query({
        query: gql(QUERY_GET_PRODUCTS_BY_NAME),
        variables: {name: name}
    });

    return result.data;
}

export const getProductsByDesc = async (desc) => {
    const QUERY_GET_PRODUCTS_BY_DESC = 
    `query ExampleQuery($description: String!) {
        productsByDesc(description: $description) {
            _id
            name
            description
            price
            total_quantity
        }
    }`;

    const result = await client.query({
        query: gql(QUERY_GET_PRODUCTS_BY_DESC),
        variables: {description: desc}
    });

    return result.data;
}

export const getProductsByPriceRange = async (minPrice, maxPrice) => {
    const QUERY_GET_PRODUCTS_BY_PRICE_RANGE = 
    `query ExampleQuery($minPrice: Float, $maxPrice: Float) {
  productsByPriceRange(minPrice: $minPrice, maxPrice: $maxPrice) {
    _id
    name
    description
    price
    total_quantity
  }
}`;

    const result = await client.query({
        query: gql(QUERY_GET_PRODUCTS_BY_PRICE_RANGE),
        variables: {minPrice: minPrice, maxPrice: maxPrice}
    });

    return result.data;
}

export const getProductById = async (id) => {
    const QUERY_GET_PRODUCT_BY_ID = 
    `query ExampleQuery($getProductByIdId: String!) {
        getProductById(id: $getProductByIdId) {
            _id
            name
            description
            price
            total_quantity
        }
    }`;

    const result = await client.query({
        query: gql(QUERY_GET_PRODUCT_BY_ID),
        variables: {getProductByIdId: id}
    });

    return result.data;
}


export const getOrderById = async (id) => {
    const QUERY_GET_ORDER_BY_ID = 
    `query ExampleQuery($getOrderId: String!) {
        getOrder(id: $getOrderId) {
            _id
            user {
                _id
                name
                role
            }
            product {
                _id
                name
                price
                total_quantity
            }
            product_quantity
            total_price
        }
    }`;

    const result = await client.query({
        query: gql(QUERY_GET_ORDER_BY_ID),
        variables: {getOrderId: id}
    });

    return result.data;
}

// Mutation tests

export const createProduct = async (name, desc, price, total_quantity) => {
    const MUTATION_ADD_PRODUCT = 
    `mutation CreateProduct($productData: AddProductInput!) {
        updateOrAddProduct(productData: $productData) {
            _id
            name
            description
            price
            total_quantity
        }
    }`;

    const result = await client.mutate({
        mutation: gql(MUTATION_ADD_PRODUCT),
        variables: {
            productData: {
                name: name,
                description: desc,
                price: price,
                total_quantity: total_quantity
            }
        }
    })

    return result.data;
}

export const updateProduct = async (id, name, desc, price, total_quantity) => {
    const MUTATION_UPDATE_PRODUCT = 
    `mutation UpdateOrAddProduct($productData: AddProductInput!) {
        updateOrAddProduct(productData: $productData) {
            _id
            name
            description
            price
            total_quantity
        }
    }`;

    const result = await client.mutate({
        mutation: gql(MUTATION_UPDATE_PRODUCT),
        variables: {
            productData: {
                id: id,
                name: name,
                description: desc,
                price: price,
                total_quantity: total_quantity
            }
        }
    })

    return result.data;
}

export const removeProduct = async (productId) => {
    const MUTATION_REMOVE_PRODUCT = 
    `mutation RemoveProduct($productId: String!) {
        removeProduct(productId: $productId) {
            _id
        }
    }`;

    const result = await client.mutate({
        mutation: gql(MUTATION_REMOVE_PRODUCT),
        variables: {
            productId: productId
        }
    })

    return result.data;
}


export const createOrder = async (productId, quantity, userId) => {
    const MUTATION_ADD_ORDER = 
    `mutation CreateOrder($orderData: AddOrderInput!) {
        createOrder(orderData: $orderData) {
            _id
            user {
                _id
                name
            }
            product {
                _id
                name
                total_quantity
            }
            product_quantity
            total_price
        }
    }`;

    const result = await client.mutate({
        mutation: gql(MUTATION_ADD_ORDER),
        variables: {
            orderData: {
                productId: productId,
                quantity: quantity,
                userId: userId
            }
        }
    })

    return result.data;
}

export const updateOrder = async (id, quantity) => {
    const MUTATION_UPDATE_ORDER = 
    `mutation UpdateOrder($orderData: UpdateOrderInput!) {
        updateOrder(orderData: $orderData) {
            _id
            user {
                _id
                name
            }
            product {
                _id
                name
                price
                total_quantity
            }
            product_quantity
            total_price
        }
    }`;

    const result = await client.mutate({
        mutation: gql(MUTATION_UPDATE_ORDER),
        variables: {
            orderData: {
                orderId: id,
                new_quantity: quantity
            }
        }
    })

    return result.data;
}

export const removeOrder = async (orderId) => {
    const MUTATION_REMOVE_ORDER = 
    `mutation RemoveOrder($orderId: String!) {
        removeOrder(orderId: $orderId) {
            _id
        }
    }`;

    const result = await client.mutate({
        mutation: gql(MUTATION_REMOVE_ORDER),
        variables: {
            orderId: orderId
        }
    })

    return result.data;
}








