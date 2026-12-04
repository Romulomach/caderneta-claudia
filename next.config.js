/** @type {import('next').NextConfig} */
const nextConfig = {};

const withPWA = require("next-pwa")({
  dest: "public",
  // No App Router o next-pwa não injeta o registro: quem registra é components/registrar-sw.tsx
  register: false,
  // Em `next dev` não gera sw.js (o registrar-sw.tsx também só registra em produção)
  disable: process.env.NODE_ENV === "development",
  // Este arquivo responde 404 no App Router; se entrar no precache, o worker não instala
  buildExcludes: [/app-build-manifest\.json$/],
  // Substitui as regras padrão do next-pwa (que guardariam /api/ em cache).
  // A primeira regra que casar com o pedido é a que vale, por isso /api/ vem antes.
  // As funções vão como texto para dentro do sw.js: não use variáveis de fora delas.
  runtimeCaching: [
    {
      // 1. Resumo do mês e qualquer outra rota /api/: só a rede, nunca cópia guardada
      urlPattern: ({ url }) => url.pathname.startsWith("/api/"),
      handler: "NetworkOnly",
    },
    {
      // 2. Imagens, fontes, CSS e JS: do cache primeiro, da rede só se ainda não estiver guardado.
      // Os arquivos do Next têm hash no nome, então um deploy novo traz nomes novos em vez de ficar preso na cópia.
      urlPattern: ({ request }) => ["image", "font", "style", "script"].includes(request.destination),
      handler: "CacheFirst",
      options: {
        cacheName: "estaticos",
        expiration: { maxEntries: 100, maxAgeSeconds: 30 * 24 * 60 * 60 },
        cacheableResponse: { statuses: [200] },
      },
    },
    {
      // 3. Páginas abertas pelo ícone ou pela barra de endereço: rede primeiro; sem resposta em 3 s, a cópia.
      // Mesmo cache "paginas" que o registrar-sw.tsx preenche na primeira visita.
      // A cópia do /dashboard traz o mês de quando foi guardada; os números continuam vindo da rede (regra 1).
      urlPattern: ({ request }) => request.mode === "navigate",
      handler: "NetworkFirst",
      options: {
        cacheName: "paginas",
        networkTimeoutSeconds: 3,
        expiration: { maxEntries: 32 },
        // Só 200: o redirecionamento do middleware para /login (status 0 no worker) não substitui a página
        cacheableResponse: { statuses: [200] },
      },
    },
  ],
});

module.exports = withPWA(nextConfig);
