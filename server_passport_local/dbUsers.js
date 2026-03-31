import { getUsers } from "./db.js";

const usersData = await getUsers();

console.log("Read", usersData.length, "users");
console.log(usersData)


export async function findUser (name) {
    return usersData.find(user =>
        user.username == name);
}

export async function validUser(name, password) {
    const user = usersData.find(user =>
        user.username == name && user.password == password);
    console.log(user);
    return user;
}