import { renderUI } from './ui.js';

const params = new URLSearchParams(location.search);
const q = params.get('q') || '';

renderUI(q);
