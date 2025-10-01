// landing.js
document.addEventListener('DOMContentLoaded', async () => {
    // Wait a tiny bit to ensure DOM is fully ready
    await new Promise(resolve => setTimeout(resolve, 10));

    // Get DOM elements
    const marketplaceBtn = document.getElementById('marketplace');
    const findTripBtn = document.getElementById('find-trip-btn');
    const recentTripsBtn = document.getElementById('recent-trips-btn');
    const createTripBtn = document.getElementById("create-trip-btn");
    const settingsBtn = document.getElementById('settings-btn');

    // Trip input elements
    const linkInputContainer = document.getElementById('link-input-container');
    const tripLinkInput = document.getElementById('trip-link-input');
    const startTripBtn = document.getElementById('start-trip-btn');

    // Check if elements exist before adding event listeners
    if (!marketplaceBtn || !findTripBtn || !recentTripsBtn || !createTripBtn || !settingsBtn) {
        console.error('One or more DOM elements not found');
        return;
    }

    let isInputVisible = false;

    // Menu item handlers
    marketplaceBtn.addEventListener('click', (e) => {
        e.preventDefault();
        chrome.tabs.create({ url: 'https://heelpmi-marketplace.example.com' });
        window.close();
    });

    findTripBtn.addEventListener('click', (e) => {
        e.preventDefault();
        isInputVisible = !isInputVisible;
        if (linkInputContainer) {
            linkInputContainer.style.display = isInputVisible ? 'block' : 'none';
        }
        if (isInputVisible && tripLinkInput) {
            tripLinkInput.focus();
        }
    });

    if (startTripBtn && tripLinkInput) {
        startTripBtn.addEventListener('click', async () => {
            const tripLink = tripLinkInput.value.trim();
            if (!tripLink) return alert('Please enter a trip link');
            if (isValidUrl(tripLink)) {
                await saveToRecentTrips(tripLink);
                chrome.tabs.create({ url: tripLink });
                window.close();
            } else {
                alert('Please enter a valid URL');
            }
        });

        tripLinkInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') startTripBtn.click();
        });
    }

    recentTripsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showRecentTrips();
    });

    settingsBtn.addEventListener('click', () => {
        chrome.windows.create({
            url: 'src/structure/settings/settings.html',
            type: 'popup',
            width: 400,
            height: 500
        });
    });

    createTripBtn.addEventListener('click', (e) => {
        e.preventDefault();
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            if (tabs[0]) {
                // Close the landing popup
                window.close();

                // Open recorder in a new popup
                chrome.windows.create({
                    url: chrome.runtime.getURL('src/structure/recorder/recorder.html'),
                    type: 'popup',
                    width: 300,
                    height: 200
                });

                // Send recording start message
                chrome.runtime.sendMessage({
                    action: "startRecording",
                    tabId: tabs[0].id
                });
            } else {
                console.error("No active tab found to start recording.");
                alert("Please open a tab to start recording.");
            }
        });
    });

    // Recent trips functionality
    async function saveToRecentTrips(url) {
        const { recentTrips = [] } = await chrome.storage.local.get(['recentTrips']);
        const newRecent = [{ url: url, title: url, timestamp: Date.now() }, ...recentTrips.filter(trip => trip.url !== url)];
        await chrome.storage.local.set({ recentTrips: newRecent.slice(0, 5) });
    }

    async function showRecentTrips() {
        const { recentTrips = [] } = await chrome.storage.local.get(['recentTrips']);
        if (recentTrips.length === 0) return alert('No recent trips found.');
        if (recentTrips.length > 0) {
            chrome.tabs.create({ url: recentTrips[0].url });
        }
    }

    function isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }
});