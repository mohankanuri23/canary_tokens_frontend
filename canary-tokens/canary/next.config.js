/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: false },
      { source: "/create-token.html", destination: "/create-token", permanent: false },
      { source: "/my-tokens.html", destination: "/my-tokens", permanent: false },
      { source: "/alerts.html", destination: "/alerts", permanent: false },
      { source: "/analytics.html", destination: "/analytics", permanent: false },
      { source: "/how-it-works", destination: "/", permanent: false },
      { source: "/implementation", destination: "/", permanent: false },
      { source: "/case-studies", destination: "/", permanent: false },
      { source: "/conclusion", destination: "/", permanent: false },
      { source: "/how-it-works.html", destination: "/", permanent: false },
      { source: "/implementation.html", destination: "/", permanent: false },
      { source: "/case-studies.html", destination: "/", permanent: false },
      { source: "/conclusion.html", destination: "/", permanent: false }
    ];
  }
};

module.exports = nextConfig;

