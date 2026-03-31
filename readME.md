This project is a shopping application for tech products that users can view and order from. Users can filter
through the list of products by name, description, or price ranges, and can order these products if they desire.
Admins can add, edit, or delete products from the list, as well as edit and delete customers' orders.

To run this application locally, please follow the steps below:

1. Make sure npm and node is already installed on your computer, then run `npm install` 
    in the 'server_passport_local' and 'test_backend_client' folders.

2. In the 'server_passport_local' folder, run this command in the terminal:
    `node dbInit.js`
    This will populate the corresponding MongoDB collections with the sample data.

3. Run `node server.js` to start the GraphQL Apollo server and the Express server and run the application

3a. (Optional) In the 'server_passport_local' folder, run `node server_graphQL_apollo.js` in the terminal
to run the GraphQL Apollo server. Then, in the 'test_backend_client' folder under a separate terminal, 
run `node graphQL_client.js` to run a series of test GraphQL queries + mutations and view the expected outputs.

Users
    username - briant 
    password - 6789 
    role - Customer

    username - claram
    password - 2048
    role - Admin