let pool;

import mysql from 'mysql2/promise';

//setting up database connection pool
export const connectDB = () => {
  pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    connectionLimit: 100,
    waitForConnections: true
  });

  return pool;
};

export const getDB = () => {
  if (!pool) return connectDB();

  return pool;
};

export const getUserByUsernameOrEmail = async ({
  usernameOrEmail
}) => {
  const [user] = await getDB().query(
    `SELECT *
     FROM team1_users
     WHERE username = ? OR email = ?`,
    [usernameOrEmail, usernameOrEmail]
  );

  return user[0];
};

export const insertUser = async ({
  username,
  passwordHash,
  firstName,
  lastName,
  email
}) => {
  try {
    const [result] = await getDB().query(
      `INSERT INTO team1_users
       (username, passwordHash, firstName, lastName, email, created_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        username,
        passwordHash,
        firstName,
        lastName,
        email
      ]
    );

    return {
      id: result.insertId
    };
  } catch (error) {
    return {
      id: 0,
      message: "Something is wrong with your registration. Try again or check for an existing account."
    };
  }
};

// Chris - get all transactions associated with userId
export const getTransactionsById = async (userId) => {
  const [transactions] = await getDB().query(
    `SELECT *
     FROM team1_transactions
     WHERE userId = ?
     ORDER BY transactionDate DESC`,
    [userId]
  );

  return transactions;
};

// Josh - get transaction by year and month
export const getTransactionTotalsByYearMonth = async (
  userId,
  year,
  month,
  group,
  type
) => {
  if (
    group &&
    group != "category" &&
    group != "transactionType"
  ) {
    return [];
  }

  let params = [userId, year, month];

  if (type) {
    params.push(type);
  }

  const [transactions] = await getDB().query(
    `SELECT ${group ? group + "," : ""} SUM(amount) AS total
     FROM team1_transactions
     WHERE userId = ?
       AND YEAR(transactionDate) = ?
       AND MONTH(transactionDate) = ?
       ${type ? "AND transactionType = ?" : ""}
       ${group ? "GROUP BY 1 ORDER BY 2 DESC" : ""}`,
    params
  );

  return transactions;
};

// Josh - budgets for a month
export const getBudgetsByYearMonth = async (
  userId,
  year,
  month
) => {
  const [budgets] = await getDB().query(
    `SELECT category, budgetAmount
     FROM team1_budgets
     WHERE userId = ?
       AND YEAR(month) = ?
       AND MONTH(month) = ?`,
    [userId, year, month]
  );

  return budgets;
};

// Josh - latest transactions for the dashboard
export const getRecentTransactions = async (
  userId,
  limit
) => {
  const [transactions] = await getDB().query(
    `SELECT *
     FROM team1_transactions
     WHERE userId = ?
     ORDER BY transactionDate DESC, transactionId DESC
     LIMIT ?`,
    [userId, Number(limit) || 5]
  );

  return transactions;
};

// Chris - add a transaction for a user
export const insertTransaction = async ({
  userId,
  transactionType,
  category,
  amount,
  description,
  transactionDate
}) => {
  const [result] = await getDB().query(
    `INSERT INTO team1_transactions
     (
       userId,
       transactionType,
       category,
       amount,
       description,
       transactionDate
     )
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      userId,
      transactionType,
      category,
      amount,
      description || null,
      transactionDate
    ]
  );

  return result.insertId;
};

// Chris - get user by userId
export const getUserById = async (userId) => {
  const [users] = await getDB().query(
    `SELECT *
     FROM team1_users
     WHERE userId = ?`,
    [userId]
  );

  return users[0];
};

// Chris - update username
export const updateUsername = async ({
  userId,
  username
}) => {
  const [result] = await getDB().query(
    `UPDATE team1_users
     SET username = ?
     WHERE userId = ?`,
    [
      username,
      userId
    ]
  );

  return result.affectedRows;
};

// Chris - update email
export const updateUserEmail = async ({
  userId,
  email
}) => {
  const [result] = await getDB().query(
    `UPDATE team1_users
     SET email = ?
     WHERE userId = ?`,
    [
      email,
      userId
    ]
  );

  return result.affectedRows;
};

// Chris - update password
export const updateUserPassword = async ({
  userId,
  passwordHash
}) => {
  const [result] = await getDB().query(
    `UPDATE team1_users
     SET passwordHash = ?
     WHERE userId = ?`,
    [
      passwordHash,
      userId
    ]
  );

  return result.affectedRows;
};

// Ryan - Get one transaction for the edit form
export const getTransactionById = async (
  transactionId,
  userId
) => {
  const [transactions] = await getDB().query(
    `SELECT
       transactionId,
       userId,
       transactionType,
       category,
       amount,
       description,
       DATE_FORMAT(transactionDate, '%Y-%m-%d') AS transactionDate
     FROM team1_transactions
     WHERE transactionId = ? AND userId = ?`,
    [transactionId, userId]
  );

  return transactions[0];
};

// Ryan - Update transaction
export const updateTransaction = async ({
  transactionId,
  userId,
  transactionType,
  category,
  amount,
  description,
  transactionDate
}) => {
  const [result] = await getDB().query(
    `UPDATE team1_transactions
     SET transactionType = ?,
         category = ?,
         amount = ?,
         description = ?,
         transactionDate = ?
     WHERE transactionId = ? AND userId = ?`,
    [
      transactionType,
      category,
      amount,
      description,
      transactionDate,
      transactionId,
      userId
    ]
  );

  return result.affectedRows;
};

// Ryan - Delete transaction
export const deleteTransaction = async (
  transactionId,
  userId
) => {
  const [result] = await getDB().query(
    `DELETE FROM team1_transactions
     WHERE transactionId = ? AND userId = ?`,
    [transactionId, userId]
  );

  return result.affectedRows;
};

// Ryan - Get categories
export const getCategoriesByUser = async (userId) => {
  const [categories] = await getDB().query(
    `SELECT *
     FROM team1_categories
     WHERE userId = ?
     ORDER BY categoryName`,
    [userId]
  );

  return categories;
};

// Ryan - Get one category
export const getCategoryById = async (
  categoryId,
  userId
) => {
  const [categories] = await getDB().query(
    `SELECT *
     FROM team1_categories
     WHERE categoryId = ? AND userId = ?`,
    [categoryId, userId]
  );

  return categories[0];
};

// Ryan - Add category
export const insertCategory = async ({
  userId,
  categoryName,
  categoryType
}) => {
  const [result] = await getDB().query(
    `INSERT INTO team1_categories
     (userId, categoryName, categoryType)
     VALUES (?, ?, ?)`,
    [
      userId,
      categoryName,
      categoryType
    ]
  );

  return result.insertId;
};

// Ryan - Update category
export const updateCategory = async ({
  categoryId,
  userId,
  categoryName,
  categoryType
}) => {
  const [result] = await getDB().query(
    `UPDATE team1_categories
     SET categoryName = ?,
         categoryType = ?
     WHERE categoryId = ? AND userId = ?`,
    [
      categoryName,
      categoryType,
      categoryId,
      userId
    ]
  );

  return result.affectedRows;
};

// Ryan - Delete category
export const deleteCategory = async (
  categoryId,
  userId
) => {
  const [result] = await getDB().query(
    `DELETE FROM team1_categories
     WHERE categoryId = ? AND userId = ?`,
    [categoryId, userId]
  );

  return result.affectedRows;
};