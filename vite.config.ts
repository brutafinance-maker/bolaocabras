import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import dotenv from 'dotenv';
dotenv.config();

// Middleware simulando o backend durante o desenvolvimento local
const apiPlugin = () => ({
  name: 'api-middleware',
  configureServer(server: any) {
    server.middlewares.use(async (req: any, res: any, next: any) => {
      const urlObj = new URL(req.url, 'http://localhost');
      
      if (urlObj.pathname === '/api/matches') {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        try {
          const { getWorldCupMatches } = await import('./services/footballData.js');
          const matches = await getWorldCupMatches();
          res.statusCode = 200;
          res.end(JSON.stringify({
            success: true,
            count: matches.length,
            data: matches
          }));
        } catch (err: any) {
          res.statusCode = 500;
          res.end(JSON.stringify({
            success: false,
            error: 'Erro ao obter partidas da Copa do Mundo',
            details: String(err.message || err)
          }));
        }
        return;
      }

      if (urlObj.pathname.startsWith('/api/matches/')) {
        const idStr = urlObj.pathname.substring('/api/matches/'.length);
        const matchId = Number(idStr);
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        try {
          const { getMatchById } = await import('./services/footballData.js');
          const match = await getMatchById(matchId);
          res.statusCode = 200;
          res.end(JSON.stringify({
            success: true,
            data: match
          }));
        } catch (err: any) {
          res.statusCode = 500;
          res.end(JSON.stringify({
            success: false,
            error: `Erro ao obter detalhes da partida com ID ${matchId}`,
            details: String(err.message || err)
          }));
        }
        return;
      }

      if (urlObj.pathname === '/api/football-data/status') {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        const apiKey = process.env.FOOTBALL_DATA_API_KEY;
        res.statusCode = 200;
        res.end(JSON.stringify({
          configured: !!apiKey && apiKey !== "",
          status: "OK",
          timestamp: new Date().toISOString()
        }));
        return;
      }
      
      next();
    });
  }
});

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), apiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
