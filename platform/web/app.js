(() => {
  const copyDefault = 'Copy';
  const copyDone = 'Copied';

  function fallbackCopy(text) {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    helper.remove();
  }

  function setupCodeCopy() {
    for (const block of document.querySelectorAll('.code-block')) {
      if (block.querySelector('.code-copy')) {
        continue;
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'code-copy';
      button.textContent = copyDefault;
      button.setAttribute('aria-label', 'Copy code');
      button.addEventListener('click', async () => {
        const code = block.querySelector('code');
        const text = code?.innerText ?? '';
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            fallbackCopy(text);
          }
          button.textContent = copyDone;
          setTimeout(() => {
            button.textContent = copyDefault;
          }, 1400);
        } catch {
          button.textContent = 'Copy failed';
          setTimeout(() => {
            button.textContent = copyDefault;
          }, 1400);
        }
      });
      block.appendChild(button);
    }
  }

  function setupVerification() {
    const button = document.querySelector('.verify-button');
    if (!button) {
      return;
    }
    const output = document.getElementById('verify-output');
    const panel = button.closest('.verify-panel');
    const statusChip = panel?.querySelector('.status-chip');
    const domainId = button.dataset.verifyDomain;
    const exerciseId = button.dataset.verifyExercise;
    const idleLabel = button.textContent;

    function setStatus(label, kind) {
      if (!statusChip) {
        return;
      }
      statusChip.textContent = label;
      statusChip.className = `status-chip ${kind}`;
    }

    function showOutput(message) {
      if (!output) {
        return;
      }
      output.hidden = false;
      output.textContent = message;
    }

    button.addEventListener('click', async () => {
      button.disabled = true;
      button.textContent = 'Verifying…';
      if (output) {
        output.hidden = true;
        output.textContent = '';
      }

      try {
        const response = await fetch('/api/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domainId, exerciseId }),
        });
        let data = {};
        try {
          data = await response.json();
        } catch {
          data = {};
        }

        if (!response.ok) {
          showOutput(`Verification request failed: ${data.error || `HTTP ${response.status}`}`);
          button.disabled = false;
          button.textContent = idleLabel;
          return;
        }

        const detail = data.detail ? `\n\n${data.detail}` : '';
        if (data.passed) {
          showOutput(`Verification passed. Progress updated.${detail}`);
          setStatus('Passed', 'passed');
          button.textContent = 'Verified';
          setTimeout(() => window.location.reload(), 900);
        } else {
          showOutput(`Verification failed. Progress not updated.${detail}`);
          setStatus('Failed', 'failed');
          button.disabled = false;
          button.textContent = 'Verify again';
        }
      } catch (error) {
        showOutput(`Verification request failed: ${error.message}`);
        button.disabled = false;
        button.textContent = idleLabel;
      }
    });
  }

  setupCodeCopy();
  setupVerification();
})();
