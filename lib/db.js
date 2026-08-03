
let pool;

import mysql from 'mysql2/promise';
//setting up database connection pool
export const connectDB = () => {
  pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    waitForConnections: true
  });
  return pool;
};

export const getDB = () => {
  if (!pool) return connectDB();
  return pool;
};

export const getUserByUsername = async ({username}) => {
  const [user] = await getDB().query("SELECT * FROM users WHERE username = ?", [username]);
  return user;
};

