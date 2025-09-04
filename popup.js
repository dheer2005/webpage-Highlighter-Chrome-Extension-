document.getElementById('highlightBtn').addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        chrome.scripting.executeScript({
            target: { tabId: tabs[0].id },
            func: () => {
                const selection = window.getSelection();
                if (selection.rangeCount === 0) return;
                const note = prompt("Add a note for this highlight:") || "";
                const range = selection.getRangeAt(0);
                const span = document.createElement('span');
                span.className = 'highlighted-text';
                span.dataset.note = note;
                range.surroundContents(span);

                let highlights = JSON.parse(localStorage.getItem('highlights')) || [];
                
                const getXPathForElement = (el) => {
                    const idx = (sib, name) => sib ? idx(sib.previousElementSibling, name || sib.localName) + (sib.localName === name) : 1;
                    const segs = el.nodeType === 3 ? [el.parentNode.localName.toLowerCase() + '/text()'] : [el.localName.toLowerCase()];
                    for (; el && el.nodeType === 1; el = el.parentNode) segs.unshift(el.localName.toLowerCase());
                    return '/' + segs.join('/');
                };

                highlights.push({
                    startXPath: getXPathForElement(range.startContainer),
                    endXPath: getXPathForElement(range.endContainer),
                    startOffset: range.startOffset,
                    endOffset: range.endOffset,
                    note
                });

                localStorage.setItem('highlights', JSON.stringify(highlights));
                selection.removeAllRanges();
            }
        });
    });
});


document.getElementById('clearBtn').addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        chrome.scripting.executeScript({
            target: { tabId: tabs[0].id },
            function: () => {
                const highlights = document.querySelectorAll('.highlighted-text');
                highlights.forEach(span => {
                    const parent = span.parentNode;
                    while(span.firstChild) parent.insertBefore(span.firstChild, span);
                    parent.removeChild(span);
                });
                localStorage.removeItem('highlights');
            }
        });
    });
});

