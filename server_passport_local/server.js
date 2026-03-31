import passport from 'passport';
import {Strategy as LocalStrategy} from 'passport-local';

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { GraphQLError } from 'graphql';

import {typeDefs_Queries, typeDefs_Mutations,
         resolvers_Queries, resolvers_Mutations} 
    from "./server_graphQL_apollo.js";

import { validUser, findUser } 
    from './dbUsers.js';

import * as clientDB from '../test_backend_client/clientDB.js'

passport.use(
  new LocalStrategy(
    function (username, password, cb) {
      process.nextTick(async function () {
        const user = await validUser(username, password);
        if (!user) { 
          return cb(null, false, 
            { message: 'Incorrect username or password.' }); 
        }
        else {
          return cb(null, user);  
        }
  
      });
    }
  )
);

import express, { json } from 'express';
import session from 'express-session';

const app = express();

// to parse request body
app.use(express.urlencoded({extended: false}));
app.use(express.json());

// Use express session
app.use(
  session({
    secret: 'cs602_secret', 
    resave: false, 
    saveUninitialized: false
  })
);

// Initialize Passport and session
app.use(passport.initialize());
app.use(passport.session());

// Serialize user information
passport.serializeUser((user, cb) => {
  console.log("Serialize", user);
  cb(null, {
    id: user._id,
    name: user.name,
    role: user.role
  });
});


// Deserialize user information
passport.deserializeUser((obj, cb) => {
  console.log("DeSerialize", obj);
  cb(null, obj);
});

// for pretty print JSON response
app.set('json spaces', 2);

// setup handlebars view engine
import { engine } from 'express-handlebars';
app.engine('handlebars', engine({defaultLayout: 'main'}));

app.set('view engine', 'handlebars');
app.set('views', './views');

// static resources
app.use(express.static('./public'));

app.use((req, res, next) => {
    res.locals.user = req.user;
    res.locals.isAdmin = req.user?.role === "Admin";
    next();
});

// Routes

app.get('/',  function (req, res)  {
  console.log("User", req.user);
  res.render('index', {user: req.user});    
});

app.get('/login', function (req, res) {
  res.render(
    'login', {
      user: req.user, 
      messages: req.session.messages});
});
 

app.post('/login', 
  passport.authenticate('local', { 
    successRedirect: '/',
    failureRedirect: '/login',
    failureMessage: true}),
  function(req, res) {
    res.send({ token: 'Bearer Success'});
  });



const server = new ApolloServer({
  typeDefs: [typeDefs_Queries, typeDefs_Mutations], 
  resolvers: [resolvers_Queries, resolvers_Mutations]});

// Note you must call `start()` on the `ApolloServer`
// instance before passing the instance to `expressMiddleware`

await server.start();

// protected route middleware function
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login');
}

const ensureAuthorized = (requiredRole) => {
  return (req, res, next) => {
    if (req.isAuthenticated) {
      const user = req.user;
      if (user?.role === requiredRole) {
        return next();
      } else {
        res.render('error', 
          { user: req.user,
            message: 'Insufficient access permissions'});
      }
    } else {
      res.redirect('/login'); 
    }
  }
}

app.get('/account', ensureAuthenticated,
    function (req, res) {
        res.render(
            'account', {user: req.user}
        )
    }
)

// PRODUCT ENDPOINTS 

app.get('/products',
    async function (req, res) {
        let results = await clientDB.getProducts();
       
        console.log(results)

        res.format({
            'application/json': function() {
                res.json({products: results.products})
            },
            'text/html': function() {
                res.render(
                    'products', { 
                        products: results.products, 
                        isAdmin: req.user?.role === "Admin",
                        user: req.user }
                )
            }
        });
        
    }
)

app.get('/products/byName',
    async function (req, res) {
        if (req.query.name) {
            let name = req.query.name;
            let results = await clientDB.getProductsByName(name);


            res.format({
                'application/json': function() {
                    res.json({query: name, products: results.productsByName})
                },
                'text/html': function() {
                    res.render(
                        'products', { 
                            query: name, 
                            products: results.productsByName, 
                            isAdmin: req.user?.role === "Admin",
                            user: req.user }
                    )
                }
            });

            
        } else {
            res.redirect('/products');
        }
    }
)

app.post('/products/byName',
    async function (req, res) {
        let name = req.body.name;
        let results = await clientDB.getProductsByName(name);
        console.log(results);
        res.render(
            'products', { 
                query: name, 
                products: results.productsByName, 
                isAdmin: req.user?.role === "Admin",
                user: req.user }
        )
        
    }
)

app.get('/products/byDescription',
    async function (req, res) {

        if (req.query.description) {
            let description = req.query.description;
            const results = await clientDB.getProductsByDesc(description);

            res.format({
                'application/json': function() {
                    res.json({query: description, products: results.productsByDesc})
                },
                'text/html': function() {
                    res.render(
                        'products', { 
                            query: description, 
                            products: results.productsByDesc, 
                            isAdmin: req.user?.role === "Admin",
                            user: req.user }
                    )
                }
            });

        } else {
            res.redirect('/products');
        }
    }
);

app.post('/products/byDescription',
    async function (req, res) {
        let desc = req.body.description;
        let results = await clientDB.getProductsByDesc(desc);
        console.log(results);
        res.render(
            'products', { 
                query: desc, 
                isAdmin: req.user?.role === "Admin", 
                products: results.productsByDesc, 
                user: req.user }
        )
        
    }
)

app.get('/products/byPriceRange',
    async function (req, res) {

        const { minPrice, maxPrice } = req.query;

        const results = await clientDB.getProductsByPriceRange(
            minPrice ? parseFloat(minPrice) : null,
            maxPrice ? parseFloat(maxPrice) : null
        );

        res.format({
                'application/json': function() {
                    res.json({query: {minPrice, maxPrice}, products: results.productsByPriceRange})
                },
                'text/html': function() {
                    res.render('products', {
                        query: {minPrice, maxPrice},
                        products: results.productsByPriceRange,
                        isAdmin: req.user?.role === "Admin",
                        user: req.user
                    });
                }
            });

    }
);

app.post('/products/byPriceRange',
    async function (req, res) {

        const { minPrice, maxPrice } = req.body;
        console.log(minPrice, maxPrice);

        const results = await clientDB.getProductsByPriceRange(
            minPrice ? parseFloat(minPrice) : null,
            maxPrice ? parseFloat(maxPrice) : null
        );

        const searchQuery = "min: $"+minPrice+" | max: $"+maxPrice;

        res.render('products', {
            query: searchQuery,
            products: results.productsByPriceRange,
            isAdmin: req.user?.role === "Admin",
            user: req.user
        });
    }
);

app.get('/product/:id', ensureAuthenticated,
    async function (req, res) {
        
        const result = await clientDB.getProductById(req.params.id);
        console.log(result);
        res.render('productView', 
            {
                query: req.params.id,
                product: result.getProductById,
                isAdmin: req.user.role === "Admin",
                user: req.user
            });
    }
)

app.get('/addProduct', ensureAuthorized('Admin'), 
    async function (req, res) {
        
        res.render('editProductView',
            {
                isEdit: false,
                user: req.user
            }
        )
    }
)

app.post('/addProduct', ensureAuthorized('Admin'), 
    async function (req, res) {
        let result = await clientDB.createProduct(
            req.body.name, 
            req.body.description, 
            parseFloat(req.body.price), 
            parseInt(req.body.total_quantity));
        console.log(result);
        res.redirect('/product/'+result.updateOrAddProduct._id);
    }
)

app.get('/editProduct/:id', ensureAuthorized('Admin'),
    async function (req, res) {
        const result = await clientDB.getProductById(req.params.id)
        res.render('editProductView', {
            product: result.getProductById,
            isEdit: true,
            user: req.user
        });
    }
)

app.post('/editProduct/:id', ensureAuthorized('Admin'),
    async function (req, res) {
        const result = await clientDB.updateProduct(
            req.params.id,
            req.body.name,
            req.body.description,
            parseFloat(req.body.price),
            parseInt(req.body.total_quantity)
        );

        console.log(result);

        res.redirect('/product/' + req.params.id);
    }
)

app.post('/deleteProduct/:id', ensureAuthorized("Admin"),
    async function (req, res) {
        if (req.params.id) {
            let result = await clientDB.removeProduct(req.params.id);
            console.log(result);
        }
        res.redirect('/products');
        
    }
)

// CUSTOMER ENDPOINTS


app.get('/customers', ensureAuthorized('Admin'),
    async function (req, res) {
        let results = await clientDB.getCustomers();
        console.log(results)
        res.render(
            'customers', {
                customers: results.customers, 
                isAdmin: req.user.role === "Admin",
                user: req.user }
        )
    }
)

app.get('/customer/:id', ensureAuthorized('Admin'),
    async function (req, res) {
        const result = await clientDB.getCustomerById(req.params.id);
        console.log(result)
        const orderList = result.getCustomerById.orders;
        
        console.log(orderList);
        res.render('customerView',
            {
                orders: orderList
            }
        )
    }
)


// ORDER ENDPOINTS

app.get('/myOrders', ensureAuthenticated,
    async function (req, res) {
        console.log(req.user);
        const result = await clientDB.getCustomerById(req.user.id)
        
        console.log(result)
        const orderList = result.getCustomerById.orders;
        
        console.log(orderList);
        res.render('orders',
            {
                orders: orderList
            }
        )
    }
)



app.get('/order/:id', ensureAuthenticated,
    async function (req, res) {

        const result = await clientDB.getOrderById(req.params.id);
        const order = result.getOrder;

        if (!order) {
            return res.render('orderView', { order: null });
        }
        console.log("Order response ***")
        console.log(order)
        console.log("Req response ***")
        console.log(req.user);

        if (order.user._id !== req.user.id && req.user.role !== "Admin") {
            return res.status(403).send("Forbidden");
        }

        res.render('orderView', {
            order
        });
    }
);

app.get('/addOrder/:productId', ensureAuthenticated,
    async function (req, res) {
        const result = await clientDB.getProductById(req.params.productId);

        res.render('editOrderView',
            {
                product: result.getProductById,
                isEdit: false
            }
        )

    }
)

app.post('/addOrder/:productId', ensureAuthenticated,
    async function (req, res) {
        if (req.body.product_quantity <= 0) {
            res.redirect('/product/' + req.params.productId);
        } else {
            let result = await clientDB.createOrder(
                req.params.productId,
                parseInt(req.body.product_quantity),
                req.user.id,
            )
            console.log(result);
            res.redirect('/order/'+result.createOrder._id);
        }
        
    }
)

app.get('/editOrder/:id', ensureAuthorized('Admin'),
    async function (req, res) {
        const result = await clientDB.getOrderById(req.params.id)
        
        res.render('editOrderView',
            {
                order: result.getOrder,
                product: result.getOrder.product,
                isEdit: true
            }
        )
    }
)

app.post('/editOrder/:id', ensureAuthorized("Admin"),
    async function (req, res) {
        if (req.body.product_quantity <= 0) {
            res.redirect('/order/' + req.params.id);
        } else {
            const result = await clientDB.updateOrder(
                req.params.id,
                parseInt(req.body.product_quantity)
            )
            console.log(result);

            res.redirect('/order/'+result.updateOrder._id)
        }
    }
)

app.post('/deleteOrder/:id', ensureAuthorized("Admin"),
    async function (req, res) {
        if (req.params.id) {
            let result = await clientDB.removeOrder(req.params.id);
            console.log(result)
        }
        res.redirect('/customers');
    }

)


app.use("/graphql", 
  ensureAuthenticated,
  json(), 
  expressMiddleware(server, {
    context: async ({ req, res }) => {
  
        // Add the user to the context
        return { user: req.user };
      
    }
  }));

app.get('/logout', function(req, res, next){
  req.logout(function(err) {
    if (err) { return next(err); }
    res.redirect('/');
  });
});

// for debugging
app.get('/session', (req, res) => {
  res.json(req.session);
});

const PORT = 3000;

// start the Express server
app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});




