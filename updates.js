const styleTag = document.createElement('style');
styleTag.textContent = `.game-wrapper{width:100vw;height:100vh;max-width:none} .hud-drawer{max-height:78vh;overflow-y:auto}`;
document.head.appendChild(styleTag);
const bar = document.createElement('div');
bar.innerHTML = `<button onclick="document.body.classList.toggle('mobile-zoom')">📱/🖥️</button>`;
document.body.appendChild(bar);
