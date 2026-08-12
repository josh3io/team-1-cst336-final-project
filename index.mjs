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
    categoryType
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
    categoryType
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
    categoryType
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
        categoryType
      },
      error: "Category name and category type are required."
    });

    return;
  }

  await updateCategory({
    categoryId: req.params.id,
    userId: req.session.userId,
    categoryName,
    categoryType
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