// recorder.js
console.log("recorde.js")
document.addEventListener('DOMContentLoaded', () => {
    const stopBtn = document.getElementById('stop-recording-btn');
    const continueBtn = document.getElementById('continue-btn');
    const recorderView = document.querySelector('.recorder-container');
    const postRecordingView = document.getElementById('post-recording-view');

    stopBtn.addEventListener('click', async () => {
        // Prompt for filename
        const guideName = prompt("Please enter a name for your guide:", "my-new-guide");

        if (guideName) {
            // Get the recorded journal from background script
            const response = await chrome.runtime.sendMessage({ action: "getRecordingJournal" });
            const recordedSteps = response.journal || [];

            // Create the trip data with actual recorded steps
            const tripData = {
                name: guideName,
                createdAt: new Date().toISOString(),
                steps: recordedSteps
            };

            // Convert object to a JSON string and create a Blob
            const jsonString = JSON.stringify(tripData, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            // Use chrome.downloads API to trigger download
            chrome.downloads.download({
                url: url,
                filename: `${guideName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`,
                saveAs: false
            }, () => {
                // Clean up the object URL after download starts
                URL.revokeObjectURL(url);
            });

            // Tell the background script to stop the recording state
            chrome.runtime.sendMessage({ action: "stopRecording" });

            // Switch to the "Continue" view
            recorderView.style.display = 'none';
            postRecordingView.style.display = 'block';
        }
    });

    continueBtn.addEventListener('click', () => {
        // Simply close the popup - user can click extension icon again to reopen landing
        window.close();
    });
});