// Wait for the popup's HTML to be fully loaded before running the script
document.addEventListener('DOMContentLoaded', () => {

    // Get references to our clickable elements
    const findTripBtn = document.getElementById('find-trip-btn');
    const addTripBtn = document.getElementById('add-trip-btn');
    const settingsBtn = document.getElementById('settings-btn');

    // --- Event Listeners ---

    /**
     * When the user clicks "Find a Trip"
     */
    findTripBtn.addEventListener('click', () => {
        console.log("Find a Trip button clicked.");
        // NEXT STEP: You would program this to either show a list of trips
        // inside the popup, or open a new tab with your marketplace website.
        // For now, let's open the marketplace in a new tab.
        chrome.tabs.create({ url: 'https://your-marketplace-website.com/trips' });
    });

    /**
     * When the user clicks "Add New Trip"
     */
    addTripBtn.addEventListener('click', () => {
        console.log("Add New Trip button clicked.");
        // NEXT STEP: This is a more complex action. It needs to tell the background
        // script to prepare for "recording mode".
        // The background script would then inject a "recorder" UI onto the user's active tab.
        chrome.runtime.sendMessage({ action: "startRecording" });
        window.close(); // Close the popup after sending the message
    });

    /**
     * When the user clicks the Settings icon
     */
    settingsBtn.addEventListener('click', () => {
        console.log("Settings button clicked.");
        // NEXT STEP: Chrome extensions have a dedicated "options" page.
        // This is the standard way to open it.
        chrome.runtime.openOptionsPage();
    });

});