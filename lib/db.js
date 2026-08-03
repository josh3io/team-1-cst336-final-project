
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

export const getUserByUsernameOrEmail = async ({usernameOrEmail}) => {
  const [user] = await getDB().query("SELECT * FROM team1_users WHERE username = ? OR email = ?", [usernameOrEmail, usernameOrEmail]);
  return user[0];
};


export const insertUser = async({username,passwordHash,firstName,lastName,email}) => {
  try {
    const [result] = await getDB().query("INSERT INTO team1_users (username,passwordHash,firstName,lastName,email,created_at) VALUES (?,?,?,?,?,NOW())", [username, passwordHash, firstName, lastName, email]);
    return { id: result.insertId };
  } catch (error) {
    return { id: 0, message: "Something is wrong with your registration. Try again or check for an existing account." }
  }
};
