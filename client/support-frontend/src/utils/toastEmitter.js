// Lightweight event emitter for cross-component toast notifications.
// No context provider needed — just import and call showToast() from anywhere.

const emitter = new EventTarget();

/**
 * @param {string} message  - Body text
 * @param {'info'|'success'|'warning'|'error'} type
 * @param {string} [title]  - Optional bold title line
 */
/**
 * @param {string} message       - Body text
 * @param {'info'|'success'|'warning'|'error'} type
 * @param {string} [title]       - Optional bold title line
 * @param {string} [senderRole]  - 'Agent' | 'Admin' | 'Company_Owner' | 'Customer'
 *                                  Used by ToastContainer to colour the badge icon.
 */
export const showToast = (message, type = 'info', title = '', senderRole = '') => {
  emitter.dispatchEvent(
    new CustomEvent('toast', { detail: { message, type, title, senderRole, id: Date.now() } })
  );
};

export { emitter as toastEmitter };
