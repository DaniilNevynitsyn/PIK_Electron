document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('surveyForm');
    const inputs = {
        music: document.getElementById('music'),
        month: document.getElementById('month'),
        phrase: document.getElementById('phrase')
    };
    const clearFieldBtns = document.querySelectorAll('.clear-field-btn');
    const saveBtn = document.getElementById('saveBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const statusMsg = document.getElementById('statusMessage');

    const inputList = [inputs.music, inputs.month, inputs.phrase];

    // Function to show status messages
    const showStatus = (text, type) => {
        statusMsg.textContent = text;
        statusMsg.className = `status-message ${type}`;
        setTimeout(() => {
            statusMsg.className = 'status-message';
        }, 3000);
    };

    // Update buttons state
    const updateButtonsState = () => {
        let anyNotEmpty = false;

        inputList.forEach(input => {
            const btn = document.querySelector(`.clear-field-btn[data-target="${input.id}"]`);
            if (btn) {
                const isNotEmpty = input.value.trim().length > 0;
                btn.disabled = !isNotEmpty;
                if (isNotEmpty) anyNotEmpty = true;
            }
        });

        if (clearAllBtn) {
            clearAllBtn.disabled = !anyNotEmpty;
        }
    };

    // Input event listeners
    inputList.forEach((input, index) => {
        input.addEventListener('input', updateButtonsState);

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (index < inputList.length - 1) {
                    inputList[index + 1].focus();
                } else {
                    saveBtn.focus();
                }
            }
        });
    });

    // Individual clear buttons
    clearFieldBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const input = inputs[targetId];
            if (input) {
                input.value = '';
                input.focus();
                updateButtonsState();
            }
        });

        // Allow Enter key to activate the clear button when focused
        btn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                btn.click();
            }
        });
    });

    // Clear All button
    clearAllBtn.addEventListener('click', async () => {
        const confirmed = await window.api.showConfirm('Ви впевнені, що хочете очистити усю введену інформацію?');
        if (confirmed) {
            inputList.forEach(input => {
                input.value = '';
                input.disabled = false;
            });
            updateButtonsState();
            inputList[0].focus();
        }
    });

    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = {
            music: inputs.music.value.trim(),
            month: inputs.month.value.trim(),
            phrase: inputs.phrase.value.trim()
        };

        if (!data.music && !data.month && !data.phrase) {
            await window.api.showAlert('Будь ласка, заповніть хоча б одне поле.');
            inputList[0].focus();
            return;
        }

        const confirmed = await window.api.showConfirm('Ви дійсно готові надіслати відповіді?');
        if (confirmed) {
            try {
                const result = await window.api.saveAnswers(data);
                if (result.success) {
                    showStatus('Відповіді успішно збережено!', 'success');
                    inputList.forEach(input => input.value = '');
                    updateButtonsState();
                    await window.api.showAlert('Відповіді успішно надіслано!');
                    inputList[0].focus();
                } else {
                    showStatus(`Помилка: ${result.error}`, 'error');
                }
            } catch (error) {
                showStatus(`Помилка: ${error.message}`, 'error');
            }
        }
    });

    // Initial state
    updateButtonsState();
});
