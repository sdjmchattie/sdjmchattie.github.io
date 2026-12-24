var contactAlertTimeout;

async function handleFormspreeSubmit(event) {
  event.preventDefault();
  var form = document.getElementById("contact-form");
  if (!form) {
    return;
  }
  var fallbackError = "Oops! There was a problem submitting your form";
  var data = new FormData(event.target);
  fetch(event.target.action, {
    method: form.method,
    body: data,
    headers: {
      Accept: "application/json",
    },
  })
    .then((response) => {
      if (response.ok) {
        contactAlert("success", "Thanks for your submission!");
        form.reset();
      } else {
        return response
          .json()
          .then((data) => {
            if (data && Array.isArray(data.errors) && data.errors.length > 0) {
              var messages = data.errors
                .map((err) =>
                  err && typeof err.message === "string" ? err.message.trim() : ""
                )
                .filter(Boolean);
              if (messages.length > 0) {
                contactAlert("danger", messages.join(" "));
                return;
              }
            }
            contactAlert("danger", fallbackError);
          })
          .catch(() => {
            contactAlert("danger", fallbackError);
          });
      }
    })
    .catch(() => {
      contactAlert("danger", fallbackError);
    });
}

function contactAlert(type, message) {
  var contactFormStatus = document.getElementById("contact-form-status");
  if (!contactFormStatus) {
    return;
  }

  if (contactAlertTimeout) {
    clearTimeout(contactAlertTimeout);
    contactAlertTimeout = null;
  }

  var alertConfig = {
    success: {
      className: "success",
      icon: "#check-circle-fill",
      label: "Success:",
    },
    danger: {
      className: "danger",
      icon: "#exclamation-triangle-fill",
      label: "Error:",
    },
    warning: {
      className: "warning",
      icon: "#exclamation-triangle-fill",
      label: "Warning:",
    },
    info: {
      className: "info",
      icon: "#info-fill",
      label: "Info:",
    },
  };
  var config = alertConfig[type] || alertConfig.info;

  var alertEl = document.createElement("div");
  alertEl.className = "alert alert-" + config.className + " d-flex align-items-center";
  alertEl.setAttribute("role", "alert");

  var svgNS = "http://www.w3.org/2000/svg";
  var xlinkNS = "http://www.w3.org/1999/xlink";
  var svgEl = document.createElementNS(svgNS, "svg");
  svgEl.setAttribute("class", "bi flex-shrink-0 me-2");
  svgEl.setAttribute("role", "img");
  svgEl.setAttribute("aria-label", config.label);

  var useEl = document.createElementNS(svgNS, "use");
  useEl.setAttribute("href", config.icon);
  useEl.setAttributeNS(xlinkNS, "xlink:href", config.icon);
  svgEl.appendChild(useEl);

  var messageEl = document.createElement("div");
  messageEl.textContent = String(message ?? "");

  var closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "btn-close";
  closeBtn.setAttribute("data-bs-dismiss", "alert");
  closeBtn.setAttribute("aria-label", "Close");

  alertEl.appendChild(svgEl);
  alertEl.appendChild(messageEl);
  alertEl.appendChild(closeBtn);

  contactFormStatus.replaceChildren(alertEl);

  // Auto-dismiss only success alerts so errors remain visible until dismissed
  if (config.className === "success") {
    contactAlertTimeout = setTimeout(function () {
      contactFormStatus.replaceChildren();
      contactAlertTimeout = null;
    }, 3000);
  }
}
