// =========================
// NYUMBAFIND APP JS
// =========================

document.addEventListener("DOMContentLoaded", function () {

    console.log("NyumbaFind app loaded successfully.");

    // =========================
    // SEARCH FORM VALIDATION
    // =========================

    const searchForm = document.querySelector("#property-search");

    if (searchForm) {
        searchForm.addEventListener("submit", function (event) {

            const location = document.querySelector("#location");
            const propertyType = document.querySelector("#property_type");

            let hasError = false;

            [location, propertyType].forEach(function (field) {
                if (field) {
                    field.classList.remove("field-error");
                }
            });

            if (location && location.value.trim() === "") {
                location.classList.add("field-error");
                hasError = true;
            }

            if (propertyType && propertyType.value === "") {
                propertyType.classList.add("field-error");
                hasError = true;
            }

            if (hasError) {
                event.preventDefault();
                alert("Please select at least a location and property type.");
            }
        });
    }


    // =========================
    // VIEW DETAILS BUTTONS
    // =========================

    const viewButtons = document.querySelectorAll(".view-house");

    viewButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const houseId = this.dataset.id;

            if (houseId) {
                window.location.href = "/house/" + houseId;
            }

        });

    });


    // =========================
    // MOBILE NAVIGATION
    // =========================

    const menuButton = document.querySelector(".menu-button");
    const navLinks = document.querySelector(".nav-links");

    if (menuButton && navLinks) {

        menuButton.addEventListener("click", function () {
            const isOpen = navLinks.classList.toggle("active");
            menuButton.setAttribute("aria-expanded", isOpen);
        });

        // Close the menu after a link is tapped (nicer on mobile)
        navLinks.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                navLinks.classList.remove("active");
                menuButton.setAttribute("aria-expanded", "false");
            });
        });

    }


    // =========================
    // CONTACT FORM (AJAX)
    // =========================

    const contactForm = document.querySelector("#contact-form");
    const contactStatus = document.querySelector("#contact-status");

    if (contactForm) {

        contactForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const name = document.querySelector("#name");
            const email = document.querySelector("#email");
            const message = document.querySelector("#message");

            if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
                showContactStatus("Please fill in all fields.", "error");
                return;
            }

            const formData = new FormData(contactForm);

            fetch(contactForm.action, {
                method: "POST",
                headers: { "X-Requested-With": "XMLHttpRequest" },
                body: formData
            })
                .then(function (response) {
                    return response.json();
                })
                .then(function (data) {
                    if (data.success) {
                        showContactStatus(data.message || "Message sent successfully.", "success");
                        contactForm.reset();
                    } else {
                        showContactStatus(data.message || "Something went wrong. Please try again.", "error");
                    }
                })
                .catch(function () {
                    showContactStatus("Could not send message. Please try again later.", "error");
                });
        });

    }

    function showContactStatus(text, type) {
        if (!contactStatus) return;
        contactStatus.textContent = text;
        contactStatus.classList.remove("success", "error");
        contactStatus.classList.add(type);
    }


    // =========================
    // AUTO-HIDE FLASH MESSAGES
    // =========================

    const flashMessages = document.querySelectorAll(".flash-message");

    flashMessages.forEach(function (message) {

        setTimeout(function () {
            message.style.display = "none";
        }, 5000);

    });

});