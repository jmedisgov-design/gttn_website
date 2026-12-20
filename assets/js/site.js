/* global CSS, FormData */
// gttn.global: the mobile menu and the contact form. No cookies, no tracking, no third-party requests.
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Contact form: the GTTN app e-mails the message to info@gttn.global. Nothing is stored by the website.
  var form = document.querySelector('form.contact');
  if (!form) return;
  var status = form.querySelector('.form-status');
  var send = form.querySelector('button[type=submit]');
  var topic = new URLSearchParams(location.search).get('topic');
  if (topic && form.topic.querySelector('option[value="' + CSS.escape(topic) + '"]'))
    form.topic.value = topic;
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    var message = {};
    new FormData(form).forEach(function (value, name) {
      message[name] = value;
    });
    var failed = function () {
      status.textContent = 'The message could not be sent. Please write to info@gttn.global.';
    };
    send.disabled = true;
    status.textContent = 'Sending…';
    fetch(form.getAttribute('data-endpoint'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(message),
    })
      .then(function (r) {
        if (!r.ok) return failed();
        form.reset();
        status.textContent = 'Thank you. Your message has been sent; we reply within two working days.';
      })
      .catch(failed)
      .then(function () {
        send.disabled = false;
      });
  });
})();
