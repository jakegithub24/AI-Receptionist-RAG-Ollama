/* ----- Upload page ----- */
const uploadForm = document.getElementById('upload-form');
if (uploadForm) {
  const fileInput = document.getElementById('pdfs');
  const fileList  = document.getElementById('file-list');
  const submitBtn = document.getElementById('submit-btn');
  const status    = document.getElementById('status');

  fileInput.addEventListener('change', () => {
    fileList.innerHTML = '';
    for (const f of fileInput.files) {
      const li = document.createElement('li');
      li.textContent = `${f.name} (${(f.size / 1024).toFixed(1)} KB)`;
      fileList.appendChild(li);
    }
  });

  uploadForm.addEventListener('submit', () => {
    submitBtn.disabled = true;
    status.textContent = 'Uploading and ingesting PDFs… this may take a moment.';
    status.className = 'status loading';
  });
}

/* ----- Assistant page ----- */
const askForm = document.getElementById('ask-form');
if (askForm) {
  const chatWindow    = document.getElementById('chat-window');
  const questionInput = document.getElementById('question');

  function addMessage(role, text) {
    const div = document.createElement('div');
    div.className = `message ${role}`;
    div.textContent = text;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return div;
  }

  askForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const question = questionInput.value.trim();
    if (!question) return;

    addMessage('user', question);
    questionInput.value = '';
    const thinking = addMessage('bot', 'Thinking…');

    try {
      const resp = await fetch('/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      const data = await resp.json();
      thinking.remove();
      addMessage('bot', data.answer || data.error || 'No response');
    } catch (err) {
      thinking.remove();
      addMessage('bot', `Error: ${err.message}`);
    }
  });
}
