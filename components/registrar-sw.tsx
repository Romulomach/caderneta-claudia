"use client";

import { useEffect } from "react";

// Registra o service worker que o next-pwa gera em public/sw.js (com register: false ele não registra sozinho).
// Só em produção: em `next dev` o next-pwa fica desligado e não existe sw.js.
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js").catch((erro) => {
      console.error("Não consegui registrar o service worker:", erro);
    });

    navigator.serviceWorker.ready.then(guardarPaginaAtual).catch(() => {
      // Sem internet: fica a cópia que já estava no cache
    });
  }, []);

  return null;
}

// Na primeira visita a página chega antes do worker, e a regra de páginas do sw.js não a vê.
// Por isso ela é buscada de novo e guardada à mão no cache "paginas" (o mesmo da regra no next.config.js),
// para o app instalado abrir sem internet já depois da primeira visita.
async function guardarPaginaAtual() {
  const endereco = window.location.href;
  const resposta = await fetch(endereco);
  // Sem sessão, o middleware manda para /login: a tela de login não entra no lugar do painel
  if (!resposta.ok || resposta.redirected) return;
  const cache = await caches.open("paginas");
  await cache.put(endereco, resposta);
}
