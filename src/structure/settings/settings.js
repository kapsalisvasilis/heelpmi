// settings.js
document.addEventListener('DOMContentLoaded', async () => {
    const languageSelect = document.getElementById('language-select');
    const saveButton = document.getElementById('save-settings');

    // Load current language
    const result = await chrome.storage.local.get('language');
    if (result.language) {
        languageSelect.value = result.language;
    }

    // Save settings
    saveButton.addEventListener('click', async () => {
        const selectedLanguage = languageSelect.value;

        await chrome.storage.local.set({ language: selectedLanguage });

        // Notify all parts of the extension about language change
        chrome.runtime.sendMessage({
            action: "languageChanged",
            language: selectedLanguage
        });

        // Show confirmation
        saveButton.textContent = 'Saved!';
        setTimeout(() => {
            saveButton.textContent = 'Save Settings';
        }, 2000);
    });
});