(() => {
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send-btn');
  const messagesEl = document.getElementById('chat-messages');
  const statusEl = document.getElementById('chat-status');
  const suggestionBtns = document.querySelectorAll('.suggestion-chip');

  if (!form || !input || !sendBtn || !messagesEl) return;

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function setStatus(text, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.toggle('is-error', isError);
  }

  function appendMessage(role, text, extraClass = '') {
    const wrapper = document.createElement('div');
    wrapper.className = `chat-message chat-message-${role}`;

    const bubble = document.createElement('div');
    bubble.className = `chat-bubble${extraClass ? ` ${extraClass}` : ''}`;
    bubble.textContent = text;

    wrapper.appendChild(bubble);
    messagesEl.appendChild(wrapper);
    scrollToBottom();
    return wrapper;
  }

  function setLoading(loading) {
    input.disabled = loading;
    sendBtn.disabled = loading;
    suggestionBtns.forEach((btn) => {
      btn.disabled = loading;
    });
    setStatus(loading ? 'Thinking...' : 'Ready to help', false);
  }

  async function submitQuestion(rawQuestion) {
    const question = rawQuestion.trim();
    if (!question) return;

    appendMessage('user', question);
    input.value = '';
    setLoading(true);

    const loadingEl = appendMessage('bot', 'Searching business documents...', 'chat-bubble-typing');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ question }),
      });

      const data = await response.json().catch(() => ({}));
      loadingEl.remove();

      if (!response.ok) {
        const errMsg = data.error || data.detail || 'Unable to get a response right now. Please try again.';
        appendMessage('bot', errMsg, 'chat-bubble-error');
        setStatus('Connection issue', true);
        return;
      }

      const answer = data.answer || data.response || 'No response received.';
      appendMessage('bot', answer);
    } catch (_err) {
      loadingEl.remove();
      appendMessage('bot', 'Network error while contacting the assistant. Please try again.', 'chat-bubble-error');
      setStatus('Offline / error', true);
    } finally {
      setLoading(false);
      input.focus();
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitQuestion(input.value);
  });

  suggestionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const question = btn.dataset.question || btn.textContent || '';
      submitQuestion(question);
    });
  });
})();
