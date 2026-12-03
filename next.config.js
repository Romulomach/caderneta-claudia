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
  // Substitui as regras padrão do next-pwa, que guardariam /api/ em cache.
  // As funções vão como texto para dentro do sw.js: não use variáveis de fora delas.
  runtimeCaching: [
    {
      // Números do painel: sempre da rede, nunca em cache
      urlPattern: ({ url }) => url.origin === self.origin && url.pathname.startsWith("/api/"),
      handler: "NetworkOnly",
    },
    {
      // Páginas abertas pelo ícone ou pela barra de endereço: rede primeiro, cópia só sem internet.
      // Mesmo cache "paginas" que o registrar-sw.tsx preenche na primeira visita.
      // Sem networkTimeoutSeconds: com rede lenta, espera a rede em vez de abrir a cópia de outro mês.
      urlPattern: ({ request }) => request.mode === "navigate",
      handler: "NetworkFirst",
      options: {
        cacheName: "paginas",
        expiration: { maxEntries: 32 },
        // Só 200: o redirecionamento do middleware para /login (status 0 no worker) não substitui a página
        cacheableResponse: { statuses: [200] },
      },
    },
  ],
});

module.exports = withPWA(nextConfig);
