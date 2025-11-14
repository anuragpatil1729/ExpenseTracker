(function(){
  document.addEventListener('DOMContentLoaded', ()=>{
    if(typeof UI.init === 'function') UI.init();
    UI.bindEvents();
    UI.refresh();
  });
})();