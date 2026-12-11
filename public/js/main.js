const orderDialog = document.getElementById('order-dialog');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');
const successMessage = document.getElementById('success-message');

const orderForm = document.getElementById('order-form');
// Работает только с формой внутри модального окна: заявка уходит на сервер,
// а обычная форма на странице /order отправляется напрямую POST /order.
const dialogForm = orderForm && orderDialog && orderForm.closest('dialog') ? orderForm : null;

function clearErrors(form) {
  form.querySelectorAll('.order-form__error').forEach((error) => error.remove());
  form.querySelectorAll('[aria-invalid]').forEach((field) => field.removeAttribute('aria-invalid'));
}

function showError(form, name, message) {
  const field = form.elements[name];
  if (!field) return;
  field.setAttribute('aria-invalid', 'true');
  const error = document.createElement('p');
  error.className = 'order-form__error';
  error.textContent = message;
  field.closest('.order-form__field').appendChild(error);
}

if (orderDialog && selectedProductInput) {
  document.querySelectorAll('.product-card__button[data-product]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedProductInput.value = button.dataset.product;
      dialogForm.reset();
      clearErrors(dialogForm);
      successMessage.hidden = true;
      orderDialog.showModal();
    });
  });

  if (closeDialogButton) {
    closeDialogButton.addEventListener('click', () => orderDialog.close());
  }
}

if (dialogForm) {
  dialogForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const response = await fetch(dialogForm.action, {
      method: 'POST',
      body: new URLSearchParams(new FormData(dialogForm))
    });
    const result = await response.json();

    clearErrors(dialogForm);
    if (!result.ok) {
      Object.entries(result.errors).forEach(([name, message]) => {
        showError(dialogForm, name, message);
      });
      return;
    }

    dialogForm.reset();
    orderDialog.close();
    successMessage.hidden = false;
    successMessage.scrollIntoView({ block: 'nearest' });
  });
}
