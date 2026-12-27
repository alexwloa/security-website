// Errors that contact.php explains to the visitor: invalid input, too many enquiries.
const EXPLAINED = [422, 429];

const form = document.querySelector('.contact form');
const status = form.querySelector('.status');
const button = form.querySelector('button');

const wanted = new URLSearchParams(location.search).get('p');
const choice = [...form.elements.recipient].find(r => r.value === wanted);
if (choice) choice.checked = true;

function show(message, failed) {
  status.textContent = message;
  status.classList.toggle('failed', failed);
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  button.disabled = true;
  show('', false);
  try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });
    // Only contact.php answers 201; anything else means the message was not sent.
    if (response.status === 201) {
      show(await response.text(), false);
      form.reset();
    } else {
      show(EXPLAINED.includes(response.status) ? await response.text() : form.dataset.failed, true);
    }
  } catch (error) {
    console.error('Contact form request failed', error);
    show(form.dataset.failed, true);
  } finally {
    button.disabled = false;
  }
});
