// Browser notifications. They only work while Pacer is open in a tab.
export const permission = () => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);

export const askToNotify = () => (permission() === 'default' ? Notification.requestPermission() : Promise.resolve(permission()));

export function notify(title) {
  if (permission() !== 'granted') return;
  try { new Notification(title); } catch {}   // some phones only allow this from a service worker
}
