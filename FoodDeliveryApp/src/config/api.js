// With the phone connected by USB, run: adb reverse tcp:5000 tcp:5000
// This makes the phone's localhost port 5000 reach the laptop backend.
export const API_BASE_URL = 'http://127.0.0.1:5000/api';
