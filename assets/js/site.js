/* global CSS, FormData */
// gttn.global: the mobile menu, the contact form and registering. No cookies, no tracking, no third-party requests.
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Registering: the GTTN app e-mails a code, and its own page asks for it. The password goes to the app only, and is
  // never put in an address.
  var register = document.querySelector('form[data-register]');
  if (register) {
    var said = register.querySelector('.form-status');
    var button = register.querySelector('button[type=submit]');
    register.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!register.reportValidity()) return;
      var v = {};
      new FormData(register).forEach(function (value, name) {
        v[name] = value;
      });
      var email = v.email.trim();
      delete v.email;
      button.disabled = true;
      said.textContent = 'Sending your code…';
      fetch(register.getAttribute('data-register'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: email, register: v }),
      })
        .then(function (r) {
          return r.json().then(function (body) {
            if (!r.ok) throw new Error((r.status === 400 && body.error && body.error.message) || '');
            location.href =
              register.getAttribute('data-app') +
              '?email=' +
              encodeURIComponent(email) +
              '&challenge=' +
              encodeURIComponent(body.challenge);
          });
        })
        .catch(function (e) {
          // Only the app's own explanation; a network failure has technical words of its own.
          said.textContent =
            e instanceof TypeError || e instanceof SyntaxError || !e.message
              ? 'Registering did not work just now. Please try again in a minute.'
              : e.message.replace(/\.?$/, '.');
          button.disabled = false;
        });
    });
    return;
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
