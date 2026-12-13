// Imagens embutidas em base64 (arquivos ao lado, em resources/):
// o conector do GitHub nao envia binarios (PNG/woff2) e limita o tamanho por envio.
// Para restaurar os PNGs originais: node scripts/restaurar-assets.js
window.__resources = {
  "https://unpkg.com/react@18.3.1/umd/react.production.min.js": "assets/js/react.production.min.js",
  "https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js": "assets/js/react-dom.production.min.js"
};
(function(){
  function fixLogo(){
    document.querySelectorAll('img[data-edufrio-logo]').forEach(function(el){
      if(window.__resources.logo && el.getAttribute('src')!==window.__resources.logo) el.setAttribute('src',window.__resources.logo);
    });
  }
  new MutationObserver(fixLogo).observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',fixLogo);
  [200,600,1200,2500].forEach(function(t){setTimeout(fixLogo,t);});
})();
