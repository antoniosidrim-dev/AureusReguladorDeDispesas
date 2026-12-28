const metaApiAureus = document.querySelector('meta[name="aureus-api-url"]');
const urlMeta = metaApiAureus?.content?.trim();
const urlSalva = localStorage.getItem('aureusApiUrl')?.trim();
window.AUREUS_API_URL = urlSalva || urlMeta || '/api/assistente';
