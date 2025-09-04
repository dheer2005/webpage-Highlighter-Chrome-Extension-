
let highlights = JSON.parse(localStorage.getItem('highlights')) || [];
highlights.forEach(h => {
    const bodyText = document.body.innerHTML;
    const newHTML = bodyText.replace(h.text, `<span class="highlighted-text" data-note="${h.note}">${h.text}</span>`);
    document.body.innerHTML = newHTML;
});

highlights.forEach(h => {
    const range = document.createRange();
    const startNode = document.evaluate(h.startXPath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
    const endNode = document.evaluate(h.endXPath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
    if (startNode && endNode) {
        range.setStart(startNode, h.startOffset);
        range.setEnd(endNode, h.endOffset);
        const span = document.createElement('span');
        span.className = 'highlighted-text';
        span.dataset.note = h.note || "";
        try {
            range.surroundContents(span);
        } catch (e) {
            console.warn("Highlight restore failed", e);
        }
    }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "highlight") {
        const selection = window.getSelection();
        if (selection.rangeCount === 0) return;

        const note = prompt("Add a note for this highlight:");
        const range = selection.getRangeAt(0);
        const span = document.createElement('span');
        span.className = 'highlighted-text';
        span.dataset.note = note || "";
        range.surroundContents(span);

        const startXPath = getXPathForElement(range.startContainer);
        const endXPath = getXPathForElement(range.endContainer);
        highlights.push({
            startXPath,
            endXPath,
            startOffset: range.startOffset,
            endOffset: range.endOffset,
            note
        });
        localStorage.setItem('highlights', JSON.stringify(highlights));
        selection.removeAllRanges();
    }
});

document.addEventListener('click', e => {
    if (e.target.classList.contains('highlighted-text')) {
        const note = e.target.dataset.note;
        if (!note) return;

        let popup = document.createElement('div');
        popup.className = 'note-popup';
        popup.innerText = note;

        document.body.appendChild(popup);
        const rect = e.target.getBoundingClientRect();
        popup.style.top = rect.bottom + window.scrollY + 'px';
        popup.style.left = rect.left + window.scrollX + 'px';

        setTimeout(() => popup.remove(), 3000);
    }
});

function getXPathForElement(el) {
    const idx = (sib, name) => sib ? idx(sib.previousElementSibling, name || sib.localName) + (sib.localName === name) : 1;
    const segs = el.nodeType === 3 ? [el.parentNode.localName.toLowerCase() + '/text()'] : [el.localName.toLowerCase()];
    for (; el && el.nodeType === 1; el = el.parentNode) segs.unshift(el.localName.toLowerCase());
    return '/' + segs.join('/');
}


