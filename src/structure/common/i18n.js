// i18n.js - Internationalization helper
class I18n {
    constructor() {
        // We will set these in the loadLanguage method
        this.currentLanguage = 'en';
        this.messages = {};
    }

    async init(lang = null) {
        // This method now handles the loading and returns the instance
        await this.loadLanguage(lang);
        return this; // Return the instance for chaining or assignment
    }

    async loadLanguage(lang = null) {
        if (lang) {
            this.currentLanguage = lang;
            await chrome.storage.local.set({ language: lang });
        } else {
            const result = await chrome.storage.local.get('language');
            this.currentLanguage = result.language || 'en';
        }

        try {
            // Make sure the path is correct for your project structure
            const url = chrome.runtime.getURL(`src/locales/${this.currentLanguage}/messages.json`);
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Failed to fetch language file: ${response.statusText}`);
            }
            this.messages = await response.json();
            this.applyTranslations();
        } catch (error) {
            console.error('Failed to load language file. Falling back to default text.', error);
            // Even if it fails, the app won't crash.
        }
    }

    getMessage(key, substitutions = []) {
        const message = this.messages[key];
        if (!message) return key;

        let text = message.message;
        substitutions.forEach((sub, index) => {
            text = text.replace(`$${index + 1}`, sub);
        });

        return text;
    }

    applyTranslations() {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const attr = element.getAttribute('data-i18n-attr');
            const text = this.getMessage(key);

            if (attr) {
                element.setAttribute(attr, text);
            } else {
                element.textContent = text;
            }
        });

        const title = this.getMessage('extensionName');
        if (document.title === 'HeelpMi Menu' || document.title === 'extensionName') {
            document.title = title;
        }
    }
}

// DO NOT create a global instance here anymore.
// We will do it from landing.js