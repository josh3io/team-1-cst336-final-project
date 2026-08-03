import express from 'express';
import dotenv from 'dotenv';

import { 
  getUserByUsername
} from './lib/db.js';

const app = express();

dotenv.config();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

app.get('/', async (req,res) => {
  res.render('login', {"loginFailed":false});
});

app.post('/login', async (req,res) => {
  const user = getUserByUsername({"username":req.body.username});
  if (!user) {
    res.render('/login',{"loginFailed":true});
    return;
  }

  let match = await bcrypt.compare(password, user.password);
  if (match) {
    res.render('/dashboard');
  } else {
    res.render('/login',{"loginFailed":true});
  }
});


app.listen(3000, ()=>{
  console.log("Express server running")
})
