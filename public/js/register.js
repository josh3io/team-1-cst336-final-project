
function isFieldChecked(id) {
  return document.querySelector('#'+id).checked;
}

function isFieldEmpty(id) {
  let fieldValue = document.querySelector('#'+id).value;
  return fieldValue.length > 0 ? false : true;
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelector('#registerBtn').addEventListener('click', (event) => {
    let pass = document.querySelector('#password').value;
    let passConf = document.querySelector('#passwordConfirm').value;
    let message = []
    if (pass != passConf) {
      message.push("Password confirmation must match");
    }
    if (pass.length < 8) {
      message.push("Password must be at least 8 letters, numbers, or symbols");
    }
    let t = isFieldEmpty('firstName')
    if (isFieldEmpty('firstName')) {
      message.push("First name is required")
    }
    if (isFieldEmpty('lastName')) {
      message.push("Last name is required")
    }
    if (isFieldEmpty('username')) {
      message.push("Username is requred")
    }
    if (isFieldEmpty('email')) {
      message.push("Email is requred")
    }
    if (!isFieldChecked('tandc')) {
      message.push("Must agree to terms and conditions")
    }

    if (message.length) {
      document.querySelector('#message ul').innerHTML = message.map((err) => `<li>${err}</li>`).join('')
      document.querySelector('#message').classList.remove('d-none')
      event.preventDefault();
      return false;
    }

  });
});
