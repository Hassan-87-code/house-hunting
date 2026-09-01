document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    const navItems = document.querySelectorAll('.nav-links a');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // Smooth Scrolling for Links
    navItems.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            if (targetId.startsWith('#')) {
                e.preventDefault();
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
                if (navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                }
            }
        });
    });

    // 2. Property Search & Filter Logic
    const searchForm = document.getElementById('property-search');
    const resetButton = document.getElementById('reset-button');

    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const selectedLocation = document.getElementById('location').value.toLowerCase();
            const selectedType = document.getElementById('property_type').value.toLowerCase();
            const selectedBedrooms = document.getElementById('bedrooms').value;
            const selectedMaxRent = document.getElementById('price').value;

            const cards = document.querySelectorAll('.property-card');

            cards.forEach(card => {
                const cardLocation = card.querySelector('.location').textContent.toLowerCase();
                const cardType = card.querySelector('.property-label').textContent.toLowerCase();
                const cardDetails = card.querySelector('.property-details').textContent;
                const cardPriceText = card.querySelector('.property-bottom strong').textContent;
                
                const cardPrice = parseInt(cardPriceText.replace(/[^0-9]/g, ''), 10);

                const matchesLocation = !selectedLocation || cardLocation.includes(selectedLocation);
                const matchesType = !selectedType || cardType.includes(selectedType);
                const matchesBedrooms = !selectedBedrooms || cardDetails.includes(`${selectedBedrooms} Bed`);
                const matchesPrice = !selectedMaxRent || cardPrice <= parseInt(selectedMaxRent, 10);

                if (matchesLocation && matchesType && matchesBedrooms && matchesPrice) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });

            document.getElementById('houses').scrollIntoView({ behavior: 'smooth' });
        });
    }

    // 3. Reset Button Event
    if (resetButton) {
        resetButton.addEventListener('click', () => {
            searchForm.reset();
            const cards = document.querySelectorAll('.property-card');
            cards.forEach(card => {
                card.style.display = 'flex';
            });
        });
    }

    // 4. View Details Modal Pop-up Logic
    const modal = document.getElementById('property-modal');
    const closeModal = document.querySelector('.close-modal');
    const viewButtons = document.querySelectorAll('.view-button');

    viewButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.property-card');
            
            document.getElementById('modal-title').textContent = card.dataset.title;
            document.getElementById('modal-location').textContent = card.dataset.location;
            document.getElementById('modal-price').textContent = card.dataset.price;
            document.getElementById('modal-desc').textContent = card.dataset.desc;
            document.getElementById('modal-img').src = card.dataset.img;

            modal.style.display = 'flex';
        });
    });

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
});