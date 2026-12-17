(() => {
  const uploadForm = document.getElementById('pdf-upload-form');
  const fileInput = document.getElementById('pdf-files');
  const dropzone = document.getElementById('upload-dropzone');
  const selectedList = document.getElementById('selected-files-list');
  const submitBtn = document.getElementById('upload-submit-btn');
  const statusBanner = document.getElementById('ingestion-status');
  const statusText = document.getElementById('ingestion-status-text');
  const activeContainer = document.getElementById('active-pdfs-container');
  const countBadge = document.getElementById('pdf-count-badge');

  if (!uploadForm || !fileInput) return;

  function showStatus(message, type = 'info') {
    if (!statusBanner || !statusText) return;
    statusBanner.hidden = false;
    statusBanner.className = `alert alert-${type}`;
    statusText.textContent = message;
  }

  function isPdfFile(file) {
    return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  }

  function renderSelectedFiles(files) {
    if (!selectedList) return;
    selectedList.innerHTML = '';

    Array.from(files).forEach((file) => {
      const li = document.createElement('li');
      const icon = document.createElement('span');
      icon.className = 'material-icons-round';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = isPdfFile(file) ? 'picture_as_pdf' : 'warning';

      const label = document.createElement('span');
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      label.textContent = `${file.name} (${sizeKb} KB)`;

      li.appendChild(icon);
      li.appendChild(label);
      selectedList.appendChild(li);
    });
  }

  function renderActivePdfs(pdfs) {
    if (!activeContainer) return;
    if (countBadge) countBadge.textContent = String(pdfs.length);

    if (!pdfs.length) {
      activeContainer.innerHTML = `
        <div class="empty-state" id="empty-pdfs-state">
          <span class="material-icons-round" aria-hidden="true">inbox</span>
          <p>No business PDFs uploaded yet. Upload PDFs on the left to populate the chatbot&rsquo;s knowledge base.</p>
        </div>
      `;
      return;
    }

    const ul = document.createElement('ul');
    ul.className = 'pdf-list';
    ul.id = 'active-pdfs-list';

    pdfs.forEach((pdf) => {
      const name = typeof pdf === 'string' ? pdf : pdf.name;
      const sizeKb = typeof pdf === 'object' && pdf.size_kb !== undefined ? pdf.size_kb : null;

      const li = document.createElement('li');
      li.className = 'pdf-item';
      li.dataset.filename = name;

      const meta = document.createElement('div');
      meta.className = 'pdf-meta';

      const icon = document.createElement('span');
      icon.className = 'material-icons-round pdf-file-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = 'description';

      const textWrap = document.createElement('div');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'pdf-name';
      nameSpan.textContent = name;
      textWrap.appendChild(nameSpan);

      if (sizeKb !== null) {
        const sizeSpan = document.createElement('span');
        sizeSpan.className = 'pdf-size';
        sizeSpan.textContent = `${sizeKb} KB`;
        textWrap.appendChild(sizeSpan);
      }

      meta.appendChild(icon);
      meta.appendChild(textWrap);

      const delForm = document.createElement('form');
      delForm.action = `/admin/delete/${encodeURIComponent(name)}`;
      delForm.method = 'post';
      delForm.className = 'pdf-delete-form';

      const delBtn = document.createElement('button');
      delBtn.type = 'submit';
      delBtn.className = 'btn btn-secondary btn-sm';
      delBtn.setAttribute('aria-label', `Delete ${name}`);
      delBtn.innerHTML = '<span class="material-icons-round" aria-hidden="true">delete_outline</span><span>Remove</span>';

      delForm.appendChild(delBtn);
      li.appendChild(meta);
      li.appendChild(delForm);
      ul.appendChild(li);
    });

    activeContainer.innerHTML = '';
    activeContainer.appendChild(ul);
  }

  fileInput.addEventListener('change', () => {
    renderSelectedFiles(fileInput.files || []);
  });

  if (dropzone) {
    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone.addEventListener(evt, (event) => {
        event.preventDefault();
        dropzone.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      dropzone.addEventListener(evt, (event) => {
        event.preventDefault();
        dropzone.classList.remove('drag-over');
      });
    });

    dropzone.addEventListener('drop', (event) => {
      const files = event.dataTransfer?.files;
      if (!files || !files.length) return;
      fileInput.files = files;
      renderSelectedFiles(files);
    });
  }

  uploadForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const files = Array.from(fileInput.files || []);
    if (!files.length) {
      showStatus('Please select at least one PDF file.', 'error');
      return;
    }

    const invalid = files.filter((f) => !isPdfFile(f));
    if (invalid.length) {
      showStatus(`Only PDF files are supported. Invalid: ${invalid.map((f) => f.name).join(', ')}`, 'error');
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    showStatus('Uploading PDFs and updating RAG knowledge base...', 'info');

    try {
      const formData = new FormData(uploadForm);
      const response = await fetch(uploadForm.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });

      if (response.redirected) {
        window.location.href = response.url;
        return;
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        window.location.reload();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        showStatus(data.error || data.detail || 'Failed to ingest PDFs.', 'error');
        return;
      }

      showStatus(data.message || 'PDFs ingested successfully. Public chatbot updated.', 'success');
      if (Array.isArray(data.uploaded_pdfs)) {
        renderActivePdfs(data.uploaded_pdfs);
      }
      uploadForm.reset();
      if (selectedList) selectedList.innerHTML = '';
    } catch (_err) {
      showStatus('Network error while uploading PDFs. Please try again.', 'error');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  if (activeContainer) {
    activeContainer.addEventListener('submit', async (event) => {
      const delForm = event.target.closest('.pdf-delete-form');
      if (!delForm) return;
      event.preventDefault();

      const btn = delForm.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      showStatus('Removing PDF and updating knowledge base...', 'info');

      try {
        const response = await fetch(delForm.action, {
          method: 'POST',
          headers: { Accept: 'application/json' },
        });

        if (response.redirected) {
          window.location.href = response.url;
          return;
        }

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          window.location.reload();
          return;
        }

        const data = await response.json();
        if (!response.ok) {
          showStatus(data.error || data.detail || 'Failed to remove PDF.', 'error');
          if (btn) btn.disabled = false;
          return;
        }

        showStatus(data.message || 'PDF removed successfully.', 'success');
        if (Array.isArray(data.uploaded_pdfs)) {
          renderActivePdfs(data.uploaded_pdfs);
        }
      } catch (_err) {
        showStatus('Network error while removing PDF.', 'error');
        if (btn) btn.disabled = false;
      }
    });
  }
})();
