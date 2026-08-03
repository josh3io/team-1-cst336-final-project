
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
  CONSTRAINT u_email UNIQUE (email),
);


