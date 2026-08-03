
DROP TABLE IF EXISTS `team1_users`;
CREATE TABLE `team1_users` (
  userId mediumint(9) NOT NULL AUTO_INCREMENT,
  username varchar(200) NOT NULL,
  password varchar(72) NOT NULL,
  PRIMARY KEY (userId),
  KEY (username)
);


