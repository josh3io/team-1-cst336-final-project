import express from 'express';
import session from 'express-session';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

import {
  getUserByUsernameOrEmail,
  insertUser,

  getUserById,
  updateUsername,
  updateUserEmail,
  updateUserPassword,


  getTransactionById,
  getTransactionsById,
  insertTransaction,
  getRecentTransactions,
  getBudgetsByYearMonth,
  getTransactionTotalsByYearMonth,
  updateTransaction,
  deleteTransaction,
  getCategoriesByUser,
  getCategoryById,
  insertCategory,
  updateCategory,
  deleteCategory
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
app.use(express.urlencoded({ extended: true }));


const requireUser = (req, res, next) => {
  if (!req.session.userId) {
    res.redirect('/');
    return;
  }

  next();
};


app.get('/', (req, res) => {
  if (!req.session.authenticated) {
    res.render('login', {
      "loginFailed": false,
      "message": "",
      data: {}
    });
    return;
  }

  res.redirect('/dashboard');
});

app.get('/transactionTotalsByMonth', requireUser, async (req, res) => {
  if (!req.query.year || !req.query.month) {
    res.status(400);
    res.send({ "error": "missing year or month" });
    return;
  }

  let transactions = await getTransactionTotalsByYearMonth(req.session.userId, req.query.year, req.query.month, req.query.group, req.query.type);
  res.send({ transactions });
});

app.get('/budgetsByMonth', requireUser, async (req, res) => {
  if (!req.query.year || !req.query.month) {
    res.status(400);
    res.send({ "error": "missing year or month" });
    return;
  }

  let budgets = await getBudgetsByYearMonth(req.session.userId, req.query.year, req.query.month);
  res.send({ budgets });
});

app.get('/recentTransactions', requireUser, async (req, res) => {
  let transactions = await getRecentTransactions(req.session.userId, req.query.limit);
  res.send({ transactions });
});


app.get('/register', (req, res) => {
  res.render('register', {
    "failed": false,
    "data": {}
  });
});


app.post('/register', async (req, res) => {
  let failed = false;

  if (req.body.password != req.body.passwordConfirm) {
    failed = true
  }

  if (
    !req.body.username ||
    !req.body.email ||
    !req.body.firstName ||
    !req.body.lastName ||
    !req.body.tandc
  ) {
    failed = true;
  }

  if (failed) {
    res.render('register', { failed });
    return;
  }

  let passwordHash = await bcrypt.hash(req.body.password, 10);
  console.log(passwordHash);

  let params = {
    ...req.body,
    passwordHash
  };

  let dbResponse = await insertUser(params);

  if (dbResponse.id > 0) {
    res.render('login', {
      loginFailed: false,
      "message": "Thank you for registering. please login!",
      "data": {}
    });
  } else {
    res.render('register', {
      "failed": true,
      data: req.body
    });
  }
});


app.get('/terms', (req, res) => {
  res.render('terms');
});


app.post('/login', async (req, res) => {
  const user = await getUserByUsernameOrEmail({
    "usernameOrEmail": req.body.username
  });

  if (!user) {
    res.render('login', {
      "loginFailed": true,
      message: "",
      data: req.body
    });

    return;
  }

  console.log(
    user,
    'compare ' + req.body.password + ' and ' + user.passwordHash
  );

  let match = await bcrypt.compare(
    req.body.password,
    user.passwordHash
  );

  if (match) {

    // Save userId so transactions and categories
    // belong to the correct user
    req.session.userId = user.userId;
    req.session.authenticated = true;

    if (req.body.remember) {
    }

    res.redirect('/dashboard');

  } else {

    res.render('login', {
      "loginFailed": true,
      message: "",
      data: req.body
    });
  }
});


app.get('/dashboard', requireUser, async (req, res) => {
  res.render('dashboard');
});

// Chris - get "/transactions" routeapp.get("/transactions", requireUser, async (req, res) => {
app.get("/transactions", requireUser, async (req, res) => {

  const transactions = await getTransactionsById(req.session.userId);

  res.render("transactions", {
    transactions
  });

});

// Chris - display add transaction form
app.get('/transactions/add', requireUser, async (req, res) => {
  try {
    const categories = await getCategoriesByUser(
      req.session.userId
    );

    return res.render('add-transaction', {
      categories,
      error: '',
      data: {}
    });
  } catch (error) {
    console.error('Error loading add transaction page:', error);

    return res.status(500).send(
      'Unable to load the add transaction page.'
    );
  }
});

// Chris - Settings route GET
app.get('/settings', requireUser, async (req, res) => {

  try {

    const user = await getUserById(
      req.session.userId
    );

    return res.render('settings', {
      user,
      error: '',
      message: ''
    });

  } catch (error) {

    console.error(
      'Error loading settings:',
      error
    );

    return res.status(500).send(
      'Unable to load settings.'
    );

  }

});

// Chris - update username
app.post(
  '/settings/username',
  requireUser,
  async (req, res) => {

    const {
      username
    } = req.body;


    if (!username) {
      return res.redirect('/settings');
    }


    try {

      await updateUsername({
        userId: req.session.userId,
        username
      });


      return res.redirect('/settings');


    } catch (error) {

      console.error(
        'Error updating username:',
        error
      );


      return res.redirect('/settings');

    }

  }
);

// Chris - update email
app.post(
  '/settings/email',
  requireUser,
  async (req, res) => {

    const {
      email
    } = req.body;


    if (!email) {
      return res.redirect('/settings');
    }


    try {

      await updateUserEmail({
        userId: req.session.userId,
        email
      });


      return res.redirect('/settings');


    } catch (error) {

      console.error(
        'Error updating email:',
        error
      );


      return res.redirect('/settings');

    }

  }
);

// Chris - update password
app.post(
  '/settings/password',
  requireUser,
  async (req, res) => {

    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = req.body;


    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.redirect('/settings');
    }


    if (newPassword !== confirmPassword) {
      return res.redirect('/settings');
    }


    try {

      const user = await getUserById(
        req.session.userId
      );


      const match = await bcrypt.compare(
        currentPassword,
        user.passwordHash
      );


      if (!match) {
        return res.redirect('/settings');
      }


      const passwordHash = await bcrypt.hash(
        newPassword,
        10
      );


      await updateUserPassword({
        userId: req.session.userId,
        passwordHash
      });


      return res.redirect('/settings');


    } catch (error) {

      console.error(
        'Error updating password:',
        error
      );


      return res.redirect('/settings');

    }

  }
);

// Chris - add transaction
app.post('/transactions/add', requireUser, async (req, res) => {
  const {
    transactionType,
    category,
    amount,
    description,
    transactionDate
  } = req.body;

  if (
    !transactionType ||
    !category ||
    !amount ||
    !transactionDate
  ) {
    const categories = await getCategoriesByUser(
      req.session.userId
    );

    return res.render('add-transaction', {
      categories,
      error: 'Please complete all required fields.',
      data: req.body
    });
  }

  try {
    await insertTransaction({
      userId: req.session.userId,
      transactionType,
      category,
      amount,
      description,
      transactionDate
    });

    return res.redirect('/transactions');
  } catch (error) {
    console.error('Error adding transaction:', error);

    const categories = await getCategoriesByUser(
      req.session.userId
    );

    return res.render('add-transaction', {
      categories,
      error: 'Unable to add the transaction. Please try again.',
      data: req.body
    });
  }
});

// Ryan - UPDATE TRANSACTION
app.get('/transactions/:id/edit', requireUser, async (req, res) => {

  const transaction = await getTransactionById(
    req.params.id,
    req.session.userId
  );

  if (!transaction) {
    res.status(404).send('Transaction not found');
    return;
  }

  const categories = await getCategoriesByUser(
    req.session.userId
  );

  res.render('edit-transaction', {
    transaction,
    categories,
    error: ""
  });
});

app.get('/monthly', requireUser, async (req, res) => {
  res.render('monthly')
});

app.post('/transactions/:id/edit', requireUser, async (req, res) => {

  const {
    transactionType,
    category,
    amount,
    description,
    transactionDate
  } = req.body;

  if (
    !transactionType ||
    !category ||
    !amount ||
    !transactionDate
  ) {

    const transaction = {
      transactionId: req.params.id,
      transactionType,
      category,
      amount,
      description,
      transactionDate
    };

    const categories = await getCategoriesByUser(
      req.session.userId
    );

    res.render('edit-transaction', {
      transaction,
      categories,
      error: "Please complete all required fields."
    });

    return;
  }

  await updateTransaction({
    transactionId: req.params.id,
    userId: req.session.userId,
    transactionType,
    category,
    amount,
    description,
    transactionDate
  });

  res.redirect('/transactions');
});


// Ryan - DELETE TRANSACTION
app.post('/transactions/:id/delete', requireUser, async (req, res) => {

  await deleteTransaction(
    req.params.id,
    req.session.userId
  );

  res.redirect('/transactions');
});


// Ryan - CATEGORY MANAGEMENT
app.get('/categories', requireUser, async (req, res) => {

  const categories = await getCategoriesByUser(
    req.session.userId
  );

  res.render('categories', {
    categories,
    editingCategory: null,
    error: ""
  });
});


// Add Category
app.post('/categories', requireUser, async (req, res) => {

  const {
    categoryName,
    categoryType,
    spendingLimit
  } = req.body;

  if (!categoryName || !categoryType) {

    const categories = await getCategoriesByUser(
      req.session.userId
    );

    res.render('categories', {
      categories,
      editingCategory: null,
      error: "Category name and category type are required."
    });

    return;
  }

  await insertCategory({
    userId: req.session.userId,
    categoryName,
    categoryType,
    spendingLimit
  });

  res.redirect('/categories');
});


// Display Edit Category
app.get('/categories/:id/edit', requireUser, async (req, res) => {

  const categories = await getCategoriesByUser(
    req.session.userId
  );

  const editingCategory = await getCategoryById(
    req.params.id,
    req.session.userId
  );

  if (!editingCategory) {
    res.status(404).send('Category not found');
    return;
  }

  res.render('categories', {
    categories,
    editingCategory,
    error: ""
  });
});


// Update Category
app.post('/categories/:id/edit', requireUser, async (req, res) => {

  const {
    categoryName,
    categoryType,
    spendingLimit
  } = req.body;

  if (!categoryName || !categoryType) {

    const categories = await getCategoriesByUser(
      req.session.userId
    );

    res.render('categories', {
      categories,
      editingCategory: {
        categoryId: req.params.id,
        categoryName,
        categoryType,
        spendingLimit
      },
      error: "Category name and category type are required."
    });

    return;
  }

  await updateCategory({
    categoryId: req.params.id,
    userId: req.session.userId,
    categoryName,
    categoryType,
    spendingLimit
  });

  res.redirect('/categories');
});


// Delete Category
app.post('/categories/:id/delete', requireUser, async (req, res) => {

  await deleteCategory(
    req.params.id,
    req.session.userId
  );

  res.redirect('/categories');
});


app.listen(3000, () => {
  console.log("Express server running");
});

// Chris: Logout route
app.get("/logout", async (req, res) => {
  if (req.session.authenticated === true) {
    req.session.authenticated = false;
    req.session.destroy();
  }
  res.redirect("/");
});
