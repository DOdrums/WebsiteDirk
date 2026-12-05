const form = document.querySelector('#contact-form');
const button = form.querySelector('button');
const formStatus = form.querySelector('.form-status');

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;

    const fields = new FormData(form);
    const data = {
        service_id: 'service_swyv7qs',
        template_id: 'template_q3ijbm1',
        user_id: 'ui8kGY2PrPJsqNjFr',
        template_params: {
            from_name: fields.get('name').trim(),
            reply_to: fields.get('from_email').trim(),
            subject: fields.get('subject').trim(),
            message: fields.get('message').trim()
        }
    };

    button.disabled = true;
    formStatus.textContent = form.dataset.sending;
    try {
        const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('EmailJS request failed');
        form.reset();
        formStatus.textContent = form.dataset.success;
    } catch {
        formStatus.textContent = form.dataset.failure;
    } finally {
        button.disabled = false;
    }
});

form.hidden = false;
document.querySelector('#contact-unavailable').hidden = true;