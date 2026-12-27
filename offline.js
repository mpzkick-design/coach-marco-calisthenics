if ('serviceWorker' in navigator) {
 navigator.serviceWorker.register('./coach-sw.js').catch(error=>console.warn('Offline setup:',error));
}
