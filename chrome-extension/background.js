chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "truthlens_check",
    title: "Analyze selection with TruthLens",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'truthlens_check') {
    const selectedText = info.selectionText || '';
    const iframeUrl = chrome.runtime.getURL('popup/index.html') + `?q=${encodeURIComponent(selectedText)}`;

    // Inject a right-side sidebar iframe into the current tab (20% width)
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (url) => {
          // Toggle if already present
          const existing = document.getElementById('truthlens-sidebar');
          if (existing) {
            existing.style.display = existing.style.display === 'none' ? 'block' : 'none';
            return;
          }

          const container = document.createElement('div');
          container.id = 'truthlens-sidebar';
          Object.assign(container.style, {
            position: 'fixed',
            top: '0px',
            right: '0px',
            height: '100vh',
            width: '20vw',
            minWidth: '320px',
            maxWidth: '480px',
            zIndex: 2147483647,
            boxShadow: '0 0 30px rgba(0,0,0,0.6)',
            borderLeft: '1px solid rgba(255,255,255,0.04)',
            background: 'transparent'
          });

          const iframe = document.createElement('iframe');
          iframe.src = url;
          Object.assign(iframe.style, {
            width: '100%',
            height: '100%',
            border: 'none',
            background: 'transparent'
          });

          const closeBtn = document.createElement('button');
          closeBtn.textContent = '✕';
          Object.assign(closeBtn.style, {
            position: 'absolute',
            left: '-36px',
            top: '12px',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            background: '#0b1220',
            color: '#6ee7ff',
            boxShadow: '0 8px 20px rgba(0,0,0,0.6)'
          });
          closeBtn.onclick = () => container.remove();

          container.appendChild(iframe);
          container.appendChild(closeBtn);
          document.body.appendChild(container);
        },
        args: [iframeUrl]
      });
    } catch (e) {
      console.error('Failed to inject sidebar', e);
      // Fallback to opening a popup window
      chrome.windows.create({
        url: iframeUrl,
        type: 'popup',
        width: 720,
        height: 800,
        focused: true
      });
    }
  }
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener(async (message, sender) => {
  if (message?.type === 'open_sidebar') {
    const selectedText = message.text || '';
    const tabId = sender?.tab?.id;
    if (!tabId) {
      // fallback: open popup window
      chrome.windows.create({ url: chrome.runtime.getURL('popup/index.html') + `?q=${encodeURIComponent(selectedText)}`, type: 'popup', width: 720, height: 800 });
      return;
    }

    const iframeUrl = chrome.runtime.getURL('popup/index.html') + `?q=${encodeURIComponent(selectedText)}`;

    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        func: (url) => {
          const existing = document.getElementById('truthlens-sidebar');
          if (existing) {
            existing.style.display = existing.style.display === 'none' ? 'block' : 'none';
            return;
          }
          const container = document.createElement('div');
          container.id = 'truthlens-sidebar';
          Object.assign(container.style, {
            position: 'fixed',
            top: '0px',
            right: '0px',
            height: '100vh',
            width: '20vw',
            minWidth: '320px',
            maxWidth: '480px',
            zIndex: 2147483647,
            boxShadow: '0 0 30px rgba(0,0,0,0.6)',
            borderLeft: '1px solid rgba(255,255,255,0.04)',
            background: 'transparent'
          });

          const iframe = document.createElement('iframe');
          iframe.src = url;
          Object.assign(iframe.style, {
            width: '100%',
            height: '100%',
            border: 'none',
            background: 'transparent'
          });

          const closeBtn = document.createElement('button');
          closeBtn.textContent = '✕';
          Object.assign(closeBtn.style, {
            position: 'absolute',
            left: '-36px',
            top: '12px',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            background: '#0b1220',
            color: '#6ee7ff',
            boxShadow: '0 8px 20px rgba(0,0,0,0.6)'
          });
          closeBtn.onclick = () => container.remove();

          container.appendChild(iframe);
          container.appendChild(closeBtn);
          document.body.appendChild(container);
        },
        args: [iframeUrl]
      });
    } catch (e) {
      console.error('Failed to inject sidebar via message', e);
      chrome.windows.create({ url: iframeUrl, type: 'popup', width: 720, height: 800 });
    }
  }
});

// When the extension icon is clicked, fetch the current selection (if any) from the active tab and open the sidebar with that text.
chrome.action.onClicked.addListener(async (tab) => {
  const tabId = tab?.id;
  if (!tabId) return;
  try {
    // Get current selection from the page
    const selResults = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => window.getSelection ? window.getSelection().toString() : ''
    });

    const selectedText = (selResults && selResults[0] && selResults[0].result) || '';
    const iframeUrl = chrome.runtime.getURL('popup/index.html') + `?q=${encodeURIComponent(selectedText)}`;

    // Inject sidebar iframe (toggle if present)
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (url) => {
        const existing = document.getElementById('truthlens-sidebar');
        if (existing) {
          existing.style.display = existing.style.display === 'none' ? 'block' : 'none';
          return;
        }

        const container = document.createElement('div');
        container.id = 'truthlens-sidebar';
        Object.assign(container.style, {
          position: 'fixed',
          top: '0px',
          right: '0px',
          height: '100vh',
          width: '20vw',
          minWidth: '320px',
          maxWidth: '480px',
          zIndex: 2147483647,
          boxShadow: '0 0 30px rgba(0,0,0,0.6)',
          borderLeft: '1px solid rgba(255,255,255,0.04)',
          background: 'transparent'
        });

        const iframe = document.createElement('iframe');
        iframe.src = url;
        Object.assign(iframe.style, {
          width: '100%',
          height: '100%',
          border: 'none',
          background: 'transparent'
        });

        const closeBtn = document.createElement('button');
        closeBtn.textContent = '✕';
        Object.assign(closeBtn.style, {
          position: 'absolute',
          left: '-36px',
          top: '12px',
          width: '32px',
          height: '32px',
          borderRadius: '6px',
          border: 'none',
          cursor: 'pointer',
          background: '#0b1220',
          color: '#6ee7ff',
          boxShadow: '0 8px 20px rgba(0,0,0,0.6)'
        });
        closeBtn.onclick = () => container.remove();

        container.appendChild(iframe);
        container.appendChild(closeBtn);
        document.body.appendChild(container);
      },
      args: [iframeUrl]
    });
  } catch (e) {
    console.error('Failed to open sidebar from action click', e);
    // Fallback: open popup window
    chrome.windows.create({ url: chrome.runtime.getURL('popup/index.html'), type: 'popup', width: 720, height: 800 });
  }
});
