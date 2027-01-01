// Waiting list form. The email (and the optional country) go straight from the
// visitor's browser to the email list service. Nothing is stored by this site.
(function () {
  var form = document.getElementById("waitlist-form");
  if (!form) return;
  var email = document.getElementById("wl-email");
  var country = document.getElementById("wl-country");
  var msg = document.getElementById("wl-msg");
  var button = form.querySelector("button");
  var done = document.getElementById("wl-done");
  var kit = (window.SITE && window.SITE.kit) || {};

  function looksLikeEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }
  function show(text) {
    msg.textContent = text;
    msg.hidden = !text;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var value = email.value.trim();
    if (!looksLikeEmail(value)) {
      show("Please check the email address. It should look like name@example.com.");
      email.focus();
      return;
    }
    if (!kit.waitlistFormId) {
      show("The waiting list is not connected yet. Nothing was sent.");
      return;
    }
    show("");
    button.disabled = true;
    var data = new FormData();
    data.append("email_address", value);
    if (kit.waitlistTagId) data.append("tags[]", kit.waitlistTagId);
    if (country.value) data.append("fields[" + kit.countryFieldName + "]", country.value);
    fetch("https://app.kit.com/forms/" + kit.waitlistFormId + "/subscriptions", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data
    })
      .then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json(); })
      .then(function (j) {
        if (j && j.status && j.status !== "success") throw new Error("not accepted");
        form.hidden = true;
        done.hidden = false;
        done.focus();
      })
      .catch(function () {
        button.disabled = false;
        show("Sorry, that did not go through. Please try again in a moment.");
      });
  });
})();
