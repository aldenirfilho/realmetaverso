(() => {
 'use strict';
 if(!window.customElements||customElements.get('guia-301'))return;
 const base=new URL('./',document.currentScript.src);
 class Guia301 extends HTMLElement{
  connectedCallback(){
   if(this.shadowRoot)return;
   const root=this.attachShadow({mode:'open'}),en=(this.lang||document.documentElement.lang).startsWith('en');
   const f=(pt,eng)=>en?eng:pt;
   const path=en&&base.pathname.endsWith('/realmetaverso/guia-301/')?'../en/guia-301/':'./';
   const box=document.createElement('section');
   box.innerHTML='<style>:host{display:block;margin:1.5rem 0;font:16px/1.5 system-ui,sans-serif;color:#f3fcff}section{background:#102b44;border-radius:20px;padding:clamp(17px,4vw,32px);overflow-wrap:anywhere}b{font:600 13px monospace;letter-spacing:.07em;color:#8fe8cc}h2{font-size:clamp(22px,4vw,30px);line-height:1.15;margin:.5em 0}p{margin:8px 0 16px}a,button{font:600 16px/1.25 system-ui;color:#fff;border-radius:10px;border:1px solid #87b7c0;background:transparent;display:inline-flex;align-items:center;text-decoration:none;box-sizing:border-box;min-height:44px;padding:10px 14px;cursor:pointer;margin:4px 6px 4px 0}a{background:#8fe8cc;color:#102b44}button[aria-pressed=true]{background:#e4f5ef;color:#102b44}:focus-visible{outline:3px solid #ffda9e;outline-offset:3px}</style>';
   function add(tag,text){const el=document.createElement(tag);el.textContent=text;box.appendChild(el);return el}
   add('b',f('360X / GUIA 301 · EXEMPLO','360X / GUIDE 301 · EXAMPLE'));
   add('h2',f('Quantas fontes de áudio?','How many audio sources?'));
   add('p',f('Dois grupos diferentes enviam a mesma gravação. Quantas gravações independentes chegaram?','Two different groups send the same recording. How many independent recordings did you receive?'));
   const a=add('button',f('Uma','One')),b=add('button',f('Duas','Two'));
   const feedback=add('p','');feedback.setAttribute('role','status');
   for(const btn of [a,b]){
    btn.type='button';btn.setAttribute('aria-pressed','false');
    btn.addEventListener('click',()=>{
     for(const item of [a,b])item.setAttribute('aria-pressed',String(btn===item));
     feedback.textContent=(btn===a?f('Isso. ','Correct. '):f('Repare na origem. ','Check the origin. '))+f('São duas mensagens, mas uma só gravação. A repetição não confirma o relato.','There are two messages but only one recording. Repetition does not verify the story.');
    });
   }
   add('a',f('Abrir simulador →','Open simulator →')).href=new URL(path+'#treino',base).href;
   add('a',f('Treinar em equipe','Team practice')).href=new URL(path+'#equipe',base).href;
   add('a',f('Meu progresso','My progress')).href=new URL(path+'#progresso',base).href;
   add('a',f('Consultar R002','Read R002')).href=new URL(path+'#R002',base).href;
   root.appendChild(box);
  }
 }
 customElements.define('guia-301',Guia301);
})();
