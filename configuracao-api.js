const metaApiAureus = document.querySelector('meta[name="aureus-api-url"]');
const urlMeta = metaApiAureus?.content?.trim();
const urlSalva = localStorage.getItem('aureusApiUrl')?.trim();
function validarUrlApiAureus(valor){try{const url=new URL(valor);const segura=url.protocol==='https:'||(url.protocol==='http:'&&(url.hostname==='127.0.0.1'||url.hostname==='localhost'));return segura&&url.pathname.endsWith('/api/assistente')?url.toString().replace(/\/$/,''):''}catch(erro){return''}}
window.AUREUS_API_URL = validarUrlApiAureus(urlSalva||urlMeta||'/api/assistente')||'/api/assistente';
