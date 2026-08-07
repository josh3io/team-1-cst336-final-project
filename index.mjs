import express from 'express';
import session from 'express-session';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

import { 
  getUserByUsernameOrEmail,
  insertUser
} from './lib/db.js';

const app = express();

dotenv.config();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.set('trust proxy', 1);
app.use(session({
  secret: 'super duper top secret',
  resave: false,
  saveUninitialized: true
}));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

app.get('/', (req,res) => {
  if (req.session.authenticated) {
    res.redirect('/dashboard');
    return;
  }
  res.render('login', {"loginFailed":false, "message": "", data:{}});
});

app.get('/register', (req,res) => {
  res.render('register', {"failed":false});
});

app.post('/register', async (req,res) => {
  let failed = false;
  if (req.body.password != req.body.passwordConfirm) {
    failed = true
  }
  if (!req.body.username || !req.body.email || !req.body.firstName || !req.body.lastName || !req.body.tandc) {
    failed = true;
  }

  if (failed) {
    res.render('register', {failed});
    return;
  }

  let passwordHash = await bcrypt.hash(req.body.password, 10);
  console.log(passwordHash)

  let params = { ...req.body, passwordHash }
  let dbResponse = await insertUser(params);
  if (dbResponse.id > 0) {
    res.render('login', {loginFailed:false, "message": "Thank you for registering. please login!"})
  } else {
    res.render('register', {"failed":true, data: req.body})
  }
});

app.get('/terms', (req,res) => {
  res.render('terms');
});

app.post('/login', async (req,res) => {
  const user = await getUserByUsernameOrEmail({"usernameOrEmail":req.body.username});
  if (!user) {
    res.render('/login',{"loginFailed":true, message:"", data:req.body});
    return;
  }

  console.log(user,'compare '+req.body.password+' and '+user.passwordHash);
  let match = await bcrypt.compare(req.body.password, user.passwordHash);
  if (match) {
    if (req.body.remember) {
      req.session.authenticated = true;
    }
    res.redirect('/dashboard');
  } else {
    res.render('login',{"loginFailed":true, message:"", data:req.body});
  }
});

app.get('/dashboard', async (req,res) => {
  res.render('dashboard')
});

app.get('/monthly', async (req,res) => {
  res.render('monthly')
});

app.listen(3000, ()=>{
  console.log("Express server running")
})
