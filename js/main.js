import { initMap, switchLayer, bindToggleButtons, coordinates, placeMarker } from './map.js';
import { initUploadZone, primaryBase64, surroundingBase64, primaryMimeType, surroundingMimeType } from './upload.js';
import { initCharCounter, initSubmitGuard } from './form.js';
import { callGemini } from './api.js';
import {
  showResults,
  showError,
  clearError,
  hideResults,
  showToast,
  setCopyButton,
  setLoadingState,
} from './render.js';
import { getApiKey, setApiKey, hasApiKey } from './storage.js';
import { TITLE_MAX, NOTES_MAX } from './config.js';

// CRITICAL: primaryBase64 and surroundingBase64 are read-only live bindings.
// Do NOT reassign them here. upload.js manages their internal state.

document.addEventListener('DOMContentLoaded', () => {
    // 1. Query DOM Elements
    const btnSettings = document.getElementById('btn-settings');
    const modalSettings = document.getElementById('modal-settings');
    const modalClose = document.getElementById('btn-modal-close');
    const apiKeyInput = document.getElementById('input-api-key');
    const btnSaveKey = document.getElementById('btn-save-api-key');
    
    const inputTitle = document.getElementById('input-title');
    const counterTitle = document.getElementById('counter-title');
    const inputNotes = document.getElementById('input-notes');
    const counterNotes = document.getElementById('counter-notes');
    
    const btnSubmit = document.getElementById('btn-submit');
    const btnLayerStd = document.getElementById('btn-layer-std');
    const btnLayerSat = document.getElementById('btn-layer-sat');

    const inputLat = document.getElementById('input-lat');
    const inputLng = document.getElementById('input-lng');
    const btnUpdateMap = document.getElementById('btn-update-map');

    // 2. Initialize Submit Guard FIRST (Fixes Hoisting Bug)
    const checkSubmitState = initSubmitGuard(btnSubmit, () => ({
        hasKey: hasApiKey(),
        hasPrimary: !!primaryBase64,
        hasSurrounding: !!surroundingBase64,
        hasTitle: inputTitle.value.trim().length > 0,
        // FIX: submit guard was missing coords check — map pin is required
        hasCoords: coordinates.lat !== null && coordinates.lng !== null
    }));

    // 3. Settings Modal Logic
    apiKeyInput.value = getApiKey();
    btnSettings.addEventListener('click', () => {
        apiKeyInput.value = getApiKey();
        modalSettings.classList.add('visible');
    });
    modalClose.addEventListener('click', () => {
        modalSettings.classList.remove('visible');
    });
    modalSettings.addEventListener('click', (e) => {
        if (e.target === modalSettings) modalSettings.classList.remove('visible');
    });
    btnSaveKey.addEventListener('click', () => {
        setApiKey(apiKeyInput.value);
        modalSettings.classList.remove('visible');
        checkSubmitState();
    });

    // 4. Map Initialization & Manual Coordinate Binding
    const { map, osmLayer, satLayer } = initMap('map-container', (lat, lng) => {
        const coordEl = document.getElementById('coord-display');
        coordEl.textContent = `Lat: ${lat.toFixed(5)} Lng: ${lng.toFixed(5)}`;
        // FIX: .has-coords class was never applied — CSS has a style for it
        coordEl.classList.add('has-coords');
        inputLat.value = lat.toFixed(5);
        inputLng.value = lng.toFixed(5);
        checkSubmitState();
    });
    bindToggleButtons(btnLayerStd, btnLayerSat, map, osmLayer, satLayer);

    // New: Manual Coordinate Button Logic
    btnUpdateMap.addEventListener('click', () => {
        const lat = parseFloat(inputLat.value);
        const lng = parseFloat(inputLng.value);
        if (!isNaN(lat) && !isNaN(lng)) {
            placeMarker(map, lat, lng, (newLat, newLng) => {
                const coordEl = document.getElementById('coord-display');
                coordEl.textContent = `Lat: ${newLat.toFixed(5)} Lng: ${newLng.toFixed(5)}`;
                coordEl.classList.add('has-coords');
                checkSubmitState();
            });
        }
    });

    // 5. Initialize Upload Zones
    initUploadZone(
        document.getElementById('zone-primary'),
        document.getElementById('preview-primary'),
        document.getElementById('filename-primary'),
        document.getElementById('btn-remove-primary'),
        document.getElementById('thumb-wrapper-primary'),
        "primary",
        () => checkSubmitState(),
        () => checkSubmitState()
    );

    initUploadZone(
        document.getElementById('zone-surrounding'),
        document.getElementById('preview-surrounding'),
        document.getElementById('filename-surrounding'),
        document.getElementById('btn-remove-surrounding'),
        document.getElementById('thumb-wrapper-surrounding'),
        "surrounding",
        () => checkSubmitState(),
        () => checkSubmitState()
    );

    // 6. Initialize Character Counters
    initCharCounter(inputTitle, counterTitle, TITLE_MAX);
    initCharCounter(inputNotes, counterNotes, NOTES_MAX);

    // 7. Initial State Check
    checkSubmitState();

    // 8. Submit API Call
    btnSubmit.addEventListener('click', async () => {
        clearError();
        if (!hasApiKey()) {
            showError("API key not set. Open settings to add your Gemini API key.");
            return;
        }
        const allInputs = [inputTitle, inputNotes, document.getElementById('zone-primary'), document.getElementById('zone-surrounding'), btnLayerStd, btnLayerSat, btnSettings, inputLat, inputLng, btnUpdateMap];
        
        try {
            const data = await callGemini({
                title: inputTitle.value.trim(),
                notes: inputNotes.value.trim(),
                lat: coordinates.lat,
                lng: coordinates.lng,
                primaryBase64,
                surroundingBase64,
                // FIX: pass actual MIME types so API doesn't hardcode image/jpeg
                primaryMimeType,
                surroundingMimeType,
                onLoadStart: () => setLoadingState(true, btnSubmit, allInputs),
                onLoadEnd: () => setLoadingState(false, btnSubmit, allInputs)
            });
            showResults(data);
            setCopyButton(document.getElementById('btn-copy-description'), data.description);
            document.getElementById('results-section').scrollIntoView({ behavior: 'smooth' });
        } catch (err) {
            showError(err.message);
        }
    });

    // 9. New Session
    document.getElementById('btn-new-session').addEventListener('click', () => {
        location.reload();
    });
});
