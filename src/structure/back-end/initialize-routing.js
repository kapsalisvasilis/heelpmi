// initialize-routing.js
console.log("HeelpMi initialize-routing.js loaded.");

// State to track recording mode
let isRecording = false;
let currentTabId = null;
let recordingJournal = [];

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log("Message received in background:", request);

    switch (request.action) {
        case "startRecording":
            isRecording = true;
            currentTabId = sender.tab?.id || request.tabId;
            recordingJournal = [];
            console.log(`Recording started on tab: ${currentTabId}`);

            // Inject content script if not already injected
            chrome.scripting.executeScript({
                target: { tabId: currentTabId },
                files: ['src/structure/content/content.js']
            });

            sendResponse({status: "recording started"});
            break;

        case "stopRecording":
            isRecording = false;

            // Collect final steps from content script
            if (currentTabId) {
                chrome.tabs.sendMessage(currentTabId, { action: "getRecordedSteps" }, (response) => {
                    if (response && response.steps) {
                        recordingJournal = recordingJournal.concat(response.steps);
                        console.log("Final recording journal:", recordingJournal);
                    }
                });
            }

            currentTabId = null;
            console.log("Recording stopped.");
            sendResponse({status: "recording stopped"});
            break;

        case "getRecordingJournal":
            sendResponse({ journal: recordingJournal });
            break;

        case "getRecordingStatus":
            sendResponse({ isRecording, tabId: currentTabId });
            break;

        case "languageChanged":
            console.log("Language changed to:", request.language);
            break;

        default:
            console.warn("Unknown action:", request.action);
    }

    return true;
});

// Listen for tab updates to record navigation
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (isRecording && tabId === currentTabId && changeInfo.url) {
        const navigationStep = {
            type: 'navigation',
            url: changeInfo.url,
            timestamp: new Date().toISOString()
        };
        recordingJournal.push(navigationStep);
        console.log("Recorded navigation:", navigationStep);
    }
});

// Clean up if tab closes while recording
chrome.tabs.onRemoved.addListener((tabId) => {
    if (tabId === currentTabId) {
        console.log(`Tab ${tabId} closed, stopping recording.`);
        isRecording = false;
        currentTabId = null;
    }
});