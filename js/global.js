// ========== TRANSIÇÃO SUAVE ENTRE PÁGINAS ==========
document.addEventListener('DOMContentLoaded', function() {
  // Aplica fade in ao carregar a página
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.4s ease';
  document.body.style.opacity = '1';

  // Função para lidar com o clique em links que devem ter transição
  function handleLinkClick(e) {
    const link = e.currentTarget;
    const href = link.getAttribute('href');
    
    // Critérios para NÃO interceptar:
    // - Link vazio ou âncora (#)
    // - Link externo (http, https, //)
    // - Link com target="_blank"
    // - Link com atributo download
    // - Link com classe 'no-transition' (opcional)
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('//') || 
        link.target === '_blank' || link.hasAttribute('download') || link.classList.contains('no-transition')) {
      return;
    }

    e.preventDefault();
    document.body.style.opacity = '0';
    setTimeout(() => {
      window.location.href = href;
    }, 400);
  }

  // Seleciona todos os links que não têm a classe 'no-transition'
  // Você pode também usar um seletor mais específico, ex.: 'a.transition-link'
  const links = document.querySelectorAll('a:not(.no-transition)');
  links.forEach(link => {
    link.addEventListener('click', handleLinkClick);
  });
});