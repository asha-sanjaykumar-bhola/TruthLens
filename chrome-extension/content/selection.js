// content script: detect text selection and show a small inline button to analyze
(function(){
  let btn = null;
  let lastSelection = '';

  function createButton() {
    btn = document.createElement('button');
    btn.id = 'truthlens-inline-btn';
    btn.textContent = 'Ask TruthLens to analyze';
    Object.assign(btn.style, {
      position: 'absolute',
      zIndex: 2147483647,
      padding: '6px 8px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      background: '#0b1220',
      color: '#6ee7ff',
      boxShadow: '0 8px 20px rgba(0,0,0,0.6)',
      fontSize: '12px'
    });

    btn.addEventListener('click', () => {
      // open sidebar using the background script by sending a message
      chrome.runtime.sendMessage({ type: 'open_sidebar', text: lastSelection });
      removeButton();
    });

    document.body.appendChild(btn);
  }

  function removeButton(){
    if (btn && btn.parentNode) btn.parentNode.removeChild(btn);
    btn = null;
  }

  function handleSelection(e){
    const sel = window.getSelection();
    const text = sel?.toString().trim();
    if (!text) { removeButton(); return; }
    lastSelection = text;

    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect) { removeButton(); return; }

    if (!btn) createButton();
    btn.style.top = (window.scrollY + rect.top - 36) + 'px';
    btn.style.left = (window.scrollX + rect.left) + 'px';
  }

  document.addEventListener('mouseup', (e) => setTimeout(() => handleSelection(e), 10));
  document.addEventListener('keyup', (e) => setTimeout(() => handleSelection(e), 10));
  document.addEventListener('scroll', () => removeButton());
  document.addEventListener('blur', () => removeButton());
})();
