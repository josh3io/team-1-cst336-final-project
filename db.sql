
DROP TABLE IF EXISTS `team1_users`;
CREATE TABLE `team1_users` (
  userId mediumint(9) NOT NULL AUTO_INCREMENT,
  username varchar(200) NOT NULL,
  email varchar(200) NOT NULL,
  passwordHash varchar(72) NOT NULL,
  firstName varchar(200) NOT NULL,
  lastName varchar(200) NOT NULL,
  created_at timestamp NOT NULL,
  PRIMARY KEY (userId),
  CONSTRAINT u_username UNIQUE (username),
  CONSTRAINT u_email UNIQUE (email)
 );

DROP TABLE IF EXISTS team1_transactions;
CREATE TABLE team1_transactions (
    transactionId MEDIUMINT UNSIGNED NOT NULL AUTO_INCREMENT,
    userId MEDIUMINT UNSIGNED NOT NULL,
    transactionType ENUM('Income','Expense') NOT NULL,
    category VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    description VARCHAR(255),
    transactionDate DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (transactionId),
    FOREIGN KEY (userId) REFERENCES team1_users(userId)
);

DROP TABLE IF EXISTS team1_budgets;
CREATE TABLE team1_budgets (
    budgetId MEDIUMINT UNSIGNED NOT NULL AUTO_INCREMENT,
    userId MEDIUMINT UNSIGNED NOT NULL,
    category VARCHAR(100) NOT NULL,
    budgetAmount DECIMAL(10,2) NOT NULL,
    month DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (budgetId),
    FOREIGN KEY (userId) REFERENCES team1_users(userId)
);