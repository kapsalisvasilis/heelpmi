// content.js
console.log("HeelpMi content script loaded.");

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "startRecording") {
        startRecording();
    } else if (request.action === "stopRecording") {
        stopRecording();
    }
});

let recordedSteps = [];
let isRecording = false;

function startRecording() {
    isRecording = true;
    recordedSteps = [];
    console.log("Recording started");

    // Record initial page
    recordPageLoad();

    // Add event listeners for user interactions
    document.addEventListener('click', recordClick, true);
    document.addEventListener('input', recordInput, true);
    document.addEventListener('change', recordChange, true);
    window.addEventListener('beforeunload', recordPageUnload);
}

function stopRecording() {
    isRecording = false;
    console.log("Recording stopped");

    // Remove event listeners
    document.removeEventListener('click', recordClick, true);
    document.removeEventListener('input', recordInput, true);
    document.removeEventListener('change', recordChange, true);
    window.removeEventListener('beforeunload', recordPageUnload);
}

function recordPageLoad() {
    if (!isRecording) return;

    const step = {
        type: 'page_load',
        url: window.location.href,
        timestamp: new Date().toISOString(),
        title: document.title
    };

    recordedSteps.push(step);
    console.log("Recorded page load:", step);
}

function recordClick(event) {
    if (!isRecording) return;

    const target = event.target;
    const step = {
        type: 'click',
        element: getElementSelector(target),
        text: target.textContent?.trim() || '',
        url: window.location.href,
        timestamp: new Date().toISOString()
    };

    recordedSteps.push(step);
    console.log("Recorded click:", step);
}

function recordInput(event) {
    if (!isRecording) return;

    const target = event.target;
    const step = {
        type: 'input',
        element: getElementSelector(target),
        value: target.value,
        url: window.location.href,
        timestamp: new Date().toISOString()
    };

    recordedSteps.push(step);
    console.log("Recorded input:", step);
}

function recordChange(event) {
    if (!isRecording) return;

    const target = event.target;
    const step = {
        type: 'change',
        element: getElementSelector(target),
        value: target.value,
        url: window.location.href,
        timestamp: new Date().toISOString()
    };

    recordedSteps.push(step);
    console.log("Recorded change:", step);
}

function recordPageUnload() {
    if (!isRecording) return;

    const step = {
        type: 'page_unload',
        url: window.location.href,
        timestamp: new Date().toISOString()
    };

    recordedSteps.push(step);
}

function getElementSelector(element) {
    if (element.id) {
        return `#${element.id}`;
    }
    if (element.className) {
        return `${element.tagName}.${element.className.split(' ')[0]}`;
    }
    return element.tagName;
}

// Get recorded steps when requested
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "getRecordedSteps") {
        sendResponse({ steps: recordedSteps });
    }
});