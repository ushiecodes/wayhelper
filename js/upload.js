export let primaryBase64 = null;
export let surroundingBase64 = null;
// FIX: expose actual MIME types so api.js doesn't hardcode image/jpeg
export let primaryMimeType = 'image/jpeg';
export let surroundingMimeType = 'image/jpeg';

export function initUploadZone(zoneEl, previewEl, filenameEl, removeBtn, thumbWrapperEl, which, onBase64Ready, onRemove) {
    const fileInput = zoneEl.querySelector('input[type="file"]');

    // Hide thumbnail wrapper initially
    thumbWrapperEl.style.display = 'none';

    // 1. Handle File Selection (No click listener needed on the label, native HTML handles it)
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            processFile(file);
        }
    });

    // 2. Drag & Drop Events
    zoneEl.addEventListener('dragover', (e) => {
        e.preventDefault(); // Required to allow dropping
    });

    zoneEl.addEventListener('drop', (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const file = e.dataTransfer.files[0];
            fileInput.files = e.dataTransfer.files; // Sync the dropped file to the input
            processFile(file);
        }
    });

    // 3. File Processing Logic
    function processFile(file) {
        const reader = new FileReader();
        // FIX: capture actual MIME type from the file object
        const mimeType = file.type || 'image/jpeg';
        
        reader.onload = (event) => {
            const dataUrl = event.target.result;
            const base64String = dataUrl.split(',')[1]; // Strip the "data:image/jpeg;base64," prefix

            // Update live bindings internally
            if (which === 'primary') { primaryBase64 = base64String; primaryMimeType = mimeType; }
            if (which === 'surrounding') { surroundingBase64 = base64String; surroundingMimeType = mimeType; }

            // Update UI: Show image, hide upload zone
            previewEl.src = dataUrl;
            filenameEl.textContent = file.name;
            filenameEl.classList.remove('hidden');
            
            thumbWrapperEl.style.display = 'block';
            zoneEl.style.display = 'none';

            onBase64Ready(base64String);
        };
        
        reader.readAsDataURL(file);
    }

    // 4. Remove Button Logic
    removeBtn.addEventListener('click', () => {
        // Clear live bindings internally
        if (which === 'primary') { primaryBase64 = null; primaryMimeType = 'image/jpeg'; }
        if (which === 'surrounding') { surroundingBase64 = null; surroundingMimeType = 'image/jpeg'; }

        // Reset UI: Clear image, show upload zone
        fileInput.value = '';
        previewEl.src = '';
        filenameEl.textContent = '';
        filenameEl.classList.add('hidden');
        
        thumbWrapperEl.style.display = 'none';
        zoneEl.style.display = 'flex';

        onRemove();
    });
}
