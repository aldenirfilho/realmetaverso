/* 360 X SOBRAL–CEARÁ — script único, sem dependências.
   Funções: menu no celular, filtros do catálogo, Ficha de Ideia (gera texto,
   copia e, se configurado, abre e-mail). Nada é enviado ou gravado. */
(function () {
  "use strict";

  /* Canal de envio das ideias. Deixe vazio até publicar o e-mail dedicado do projeto. */
  var CONTATO_EMAIL = "";

  /* ---------- Menu ---------- */
  var btn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");
  if (btn && menu) {
    btn.addEventListener("click", function () {
      var aberto = menu.getAttribute("data-open") === "true";
      menu.setAttribute("data-open", aberto ? "false" : "true");
      btn.setAttribute("aria-expanded", aberto ? "false" : "true");
    });
  }

  if (btn && menu) {
    function fechar() {
      menu.dataset.open = "false";
      btn.setAttribute("aria-expanded", "false");
    }
    menu.addEventListener("click", fechar);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.dataset.open === "true") {
        fechar();
        btn.focus();
      }
    });
  }

  /* ---------- Filtros do catálogo ---------- */
  var filtros = document.getElementById("filtros");
  if (filtros) {
    var fPilar = document.getElementById("f-pilar");
    var fDegrau = document.getElementById("f-degrau");
    var fEstado = document.getElementById("f-estado");
    var fBusca = document.getElementById("f-busca");
    var contagem = document.getElementById("f-contagem");
    var semResultado = document.getElementById("sem-resultado");
    var cards = Array.prototype.slice.call(document.querySelectorAll(".proposta"));

    function normaliza(s) {
      return (s || "").toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    }
    function aplica() {
      var p = fPilar.value, d = fDegrau.value, e = fEstado.value, q = normaliza(fBusca.value.trim());
      var visiveis = 0;
      cards.forEach(function (c) {
        var ok = true;
        if (p && c.getAttribute("data-pilar") !== p) ok = false;
        if (d && c.getAttribute("data-degrau") !== d) ok = false;
        if (e && c.getAttribute("data-estado") !== e) ok = false;
        if (q && normaliza(c.textContent).indexOf(q) === -1) ok = false;
        c.hidden = !ok;
        if (ok) visiveis++;
      });
      ["ficha-t","ideias-t"].forEach(function (id) {
        var section = document.getElementById(id).closest("section");
        section.hidden = !section.querySelector(".proposta:not([hidden])");
      });
      contagem.textContent = visiveis + " de " + cards.length + " propostas exibidas.";
      if (semResultado) semResultado.hidden = visiveis !== 0;
    }
    [fPilar, fDegrau, fEstado].forEach(function (el) { el.addEventListener("change", aplica); });
    fBusca.addEventListener("input", aplica);
    filtros.addEventListener("submit", function (ev) { ev.preventDefault(); aplica(); });
    aplica();
  }

  /* ---------- Ficha de Ideia ---------- */
  var form = document.getElementById("form-ideia");
  if (form) {
    var saida = document.getElementById("saida");
    var btnCopiar = document.getElementById("btn-copiar");
    var btnEmail = document.getElementById("btn-email");
    var msg = document.getElementById("form-msg");
    var canal = document.getElementById("canal-envio");

    if (CONTATO_EMAIL) {
      canal.textContent = "Canal de envio: " + CONTATO_EMAIL + " (usado só para receber ideias e responder você).";
    } else {
      canal.textContent = "Canal de envio em configuração: o e-mail dedicado do projeto será publicado aqui. Enquanto isso, copie a ficha e guarde — ou envie pelo canal indicado na página Sobre quando estiver disponível.";
    }

    function v(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) {
        msg.textContent = "Preencha os campos obrigatórios (pilar, situação, ideia) e marque as duas confirmações.";
        form.reportValidity();
        return;
      }
      var degrauTxt = document.getElementById("i-degrau");
      var linhas = [
        "FICHA DE IDEIA — SOBRAL PROPÕE / 360 X SOBRAL–CEARÁ",
        "Data: " + new Date().toLocaleDateString("pt-BR"),
        "",
        "Pilar: " + v("i-pilar"),
        "Bairro/distrito: " + (v("i-local") || "não informado"),
        "",
        "Situação hoje:",
        v("i-situacao"),
        "",
        "Ideia:",
        v("i-ideia"),
        "",
        "Custo estimado (degrau): " + degrauTxt.options[degrauTxt.selectedIndex].text,
        "Como saber se deu certo: " + (v("i-medir") || "a definir"),
        "Quem pode ajudar: " + (v("i-ajuda") || "a definir"),
        "",
        "Autor(a): " + (v("i-nome") || "anônimo(a)"),
        "Contato para devolutiva: " + (v("i-contato") || "não informado"),
        "",
        "Confirmo que li as Regras da Praça, não incluí dados de terceiros e autorizo a publicação após revisão."
      ];
      var texto = linhas.join("\n");
      saida.value = texto;
      btnCopiar.disabled = false;
      msg.textContent = "Ficha gerada. Copie o texto ao lado.";
      if (CONTATO_EMAIL) {
        btnEmail.href = "mailto:" + CONTATO_EMAIL + "?subject=" + encodeURIComponent("Ficha de Ideia — " + v("i-pilar")) + "&body=" + encodeURIComponent(texto);
        btnEmail.hidden = false;
      }
      saida.focus();
    });

    form.addEventListener("reset", function () {
      saida.value = "";
      btnCopiar.disabled = true;
      btnEmail.hidden = true;
      msg.textContent = "";
    });

    btnCopiar.addEventListener("click", function () {
      var texto = saida.value;
      if (!texto) return;
      function feito() { msg.textContent = "Ficha copiada. Agora é só colar onde quiser enviar."; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(feito, function () { saida.select(); msg.textContent = "Selecione o texto e copie manualmente (Ctrl+C / Cmd+C)."; });
      } else {
        saida.select();
        try { document.execCommand("copy"); feito(); } catch (e) { msg.textContent = "Selecione o texto e copie manualmente."; }
      }
    });
  }
})();
