document.addEventListener('DOMContentLoaded', () => {

  const deleteForms = document.querySelectorAll(
    'form[action*="/delete"]'
  );

  deleteForms.forEach((form) => {

    form.addEventListener('submit', (event) => {

      let message = "Are you sure you want to delete this record?";

      if (form.action.includes('/transactions/')) {
        message = "Are you sure you want to delete this transaction?";
      }

      if (form.action.includes('/categories/')) {
        message = "Are you sure you want to delete this category?";
      }

      const confirmed = confirm(message);

      if (!confirmed) {
        event.preventDefault();
      }

    });

  });

});