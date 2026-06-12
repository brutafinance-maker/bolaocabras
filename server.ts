import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { getWorldCupMatches, getMatchById } from './services/footballData.js';

dotenv.config();

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Servir os arquivos estáticos gerados pelo Vite em dist/
app.use(express.static(path.join(__dirname, 'dist')));

// Endpoint para obter todas as partidas da Copa do Mundo (com mapeamento padronizado)
app.get('/api/matches', async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const matches = await getWorldCupMatches();
    res.json({
      success: true,
      count: matches.length,
      data: matches
    });
  } catch (err: any) {
    console.error('[Backend] Erro ao obter partidas:', err.message);
    res.status(500).json({
      success: false,
      error: 'Erro ao carregar partidas da Copa do Mundo',
      details: String(err.message || err)
    });
  }
});

// Endpoint para obter uma partida específica por ID
app.get('/api/matches/:id', async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { id } = req.params;
  try {
    const match = await getMatchById(Number(id));
    res.json({
      success: true,
      data: match
    });
  } catch (err: any) {
    console.error(`[Backend] Erro ao obter partida ${id}:`, err.message);
    res.status(500).json({
      success: false,
      error: `Erro ao carregar partida com ID ${id}`,
      details: String(err.message || err)
    });
  }
});

// Endpoint público para o status da API (sem expor segredos)
app.get('/api/football-data/status', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;
  res.json({
    configured: !!apiKey && apiKey !== "",
    status: "OK",
    timestamp: new Date().toISOString()
  });
});

// Qualquer outra rota serve o index.html principal do SPA React (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Servidor] Bolão rodando com Football-Data.org na porta ${PORT}`);
});
