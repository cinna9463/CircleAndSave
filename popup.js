function extractKeywords(text, topN = 5) {
  const words = text.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
  const freq = {};
  words.forEach(w => freq[w] = (freq[w] || 0) + 1);
  return Object.entries(freq)
    .sort((a,b) => b[1]-a[1])
    .slice(0, topN)
    .map(([word,count]) => `${word} (${count})`);
}

function renderCaptures(captures) {
  const container = document.getElementById('captures');
  container.innerHTML = '';

  if (!captures.length) {
    container.textContent = 'No captures found.';
    return;
  }

  captures.forEach(cap => {
    const div = document.createElement('div');
    div.className = 'capture';

    const ts = document.createElement('div');
    ts.className = 'timestamp';
    ts.textContent = `${cap.ts} — ${cap.url}`;
    div.appendChild(ts);

    const text = cap.items.map(i => i.text).join(' ');
    const preview = document.createElement('div');
    preview.textContent = text.slice(0, 100) + (text.length > 100 ? '…' : '');
    div.appendChild(preview);

    const keywords = document.createElement('div');
    keywords.textContent = 'Keywords: ' + extractKeywords(text).join(', ');
    div.appendChild(keywords);

    container.appendChild(div);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get({captures: []}, (data) => {
    let captures = data.captures || [];
    const searchInput = document.getElementById('search');

    const fuse = new Fuse(captures.map((cap, idx) => ({
      id: idx,
      text: cap.items.map(i => i.text).join(' ')
    })), {
      keys: ['text'],
      threshold: 0.3,
    });

    renderCaptures(captures);

    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim();
      if (!query) {
        renderCaptures(captures);
        return;
      }
      const results = fuse.search(query);
      const matched = results.map(r => captures[r.item.id]);
      renderCaptures(matched);
    });
  });
});