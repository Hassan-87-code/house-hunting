const searchForm = document.querySelector("#property-search");
const contactForm = document.querySelector("#contact-form");

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}

function renderProperty(property) {
    const rent = new Intl.NumberFormat("en-KE").format(property.monthly_rent);
    return `<article class="property-card"><div class="image-container"><img src="/assets/${encodeURIComponent(property.image_name)}" alt="${escapeHtml(property.title)} in ${escapeHtml(property.location)}"><span class="property-label">${escapeHtml(property.property_type)}</span></div><div class="property-info"><h3>${escapeHtml(property.title)}</h3><p class="location">Location: ${escapeHtml(property.location)}, Nairobi</p><p>${escapeHtml(property.description)}</p><div class="property-details"><span>${property.bedrooms} Beds</span><span>${property.bathrooms} Baths</span><span>Parking</span></div><div class="property-bottom"><strong>KSh ${rent} / month</strong><button type="button" class="view-button">View Details</button></div></div></article>`;
}

function renderEmptyState() {
    return '<p class="empty-results">No homes match these filters. Try broadening your search.</p>';
}

async function loadProperties(params = new URLSearchParams()) {
    const response = await fetch(`/api/properties?${params.toString()}`);
    if (!response.ok) throw new Error("Could not load properties.");
    const properties = await response.json();
    const houses = properties.filter((property) => property.property_type === "House");
    const apartments = properties.filter((property) => property.property_type === "Apartment");
    document.querySelector("#houses .property-grid").innerHTML = houses.map(renderProperty).join("") || renderEmptyState();
    document.querySelector("#apartments .property-grid").innerHTML = apartments.map(renderProperty).join("") || renderEmptyState();
}

searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const params = new URLSearchParams(new FormData(searchForm));
    if (params.get("max_rent")) params.set("max_rent", params.get("max_rent").replace(/[^0-9]/g, ""));
    for (const [key, value] of [...params]) if (!value) params.delete(key);
    try {
        await loadProperties(params);
        document.querySelector("#houses").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (_error) {
        document.querySelector("#houses .property-grid").innerHTML = renderEmptyState();
    }
});

contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.querySelector("#contact-status");
    const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(contactForm))) });
    const result = await response.json();
    status.textContent = result.message || result.error;
    status.className = response.ok ? "form-status success" : "form-status error";
    if (response.ok) contactForm.reset();
});

loadProperties().catch(() => {
    document.querySelector("#houses .property-grid").innerHTML = renderEmptyState();
});
