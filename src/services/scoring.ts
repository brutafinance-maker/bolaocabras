/**
 * Sistema oficial de cálculo de pontuação para o Bolão (versão TypeScript para o Frontend).
 * Mantém paridade total com o arquivo requisitado em /services/scoring.js.
 */

export interface PredictionPayload {
  userId: string;
  matchId: number;
  homeGoals: number;
  awayGoals: number;
}

export interface MatchResultPayload {
  homeGoals: number;
  awayGoals: number;
}

export interface ScoreResult {
  points: number;
  reason: string;
}

/**
 * Calcula a pontuação de um palpite comparado com o resultado oficial de uma partida.
 */
export function calculateScore(
  prediction: { homeGoals: number; awayGoals: number } | null | undefined,
  result: { homeGoals: number | null; awayGoals: number | null } | null | undefined
): ScoreResult {
  // 1. Sem palpite
  if (
    !prediction || 
    prediction.homeGoals === null || 
    prediction.homeGoals === undefined
  ) {
    return { points: 0, reason: "Sem palpite" };
  }

  // Se o jogo ainda não aconteceu / não tem resultado definido
  if (
    !result || 
    result.homeGoals === null || 
    result.homeGoals === undefined ||
    result.awayGoals === null ||
    result.awayGoals === undefined
  ) {
    return { points: 0, reason: "Jogo não encerrado" };
  }

  const pHome = Math.floor(Number(prediction.homeGoals));
  const pAway = Math.floor(Number(prediction.awayGoals));
  const rHome = Math.floor(Number(result.homeGoals));
  const rAway = Math.floor(Number(result.awayGoals));

  if (isNaN(pHome) || isNaN(pAway) || isNaN(rHome) || isNaN(rAway)) {
    return { points: 0, reason: "Erro nos dados dos gols" };
  }

  // 1. Acertar placar exato
  if (pHome === rHome && pAway === rAway) {
    return { points: 9, reason: "Placar exato" };
  }

  const rWinner = rHome > rAway ? 'HOME' : (rHome < rAway ? 'AWAY' : 'DRAW');
  const pWinner = pHome > pAway ? 'HOME' : (pHome < pAway ? 'AWAY' : 'DRAW');
  const acertouVencedor = rWinner === pWinner;

  // Se o resultado do jogo foi EMPATE
  if (rWinner === 'DRAW') {
    if (pWinner === 'DRAW') {
      // Se empataram, e palpitou empate mas errou o número exato de gols (ex: 2x2 palpite contra 1x1 real)
      return { points: 6, reason: "Acertou empate" };
    } else {
      // Errou o vencedor (palpitou vitória de um time, mas deu empate).
      // Mas se o usuário acertou os gols de um dos times:
      if (pHome === rHome || pAway === rAway) {
        return { points: 1, reason: "Acertou gols de um dos times" };
      }
      return { points: 0, reason: "Não pontuou" };
    }
  }

  // Se o resultado do jogo foi VITÓRIA de um dos times (HOME ou AWAY)
  if (acertouVencedor) {
    const winningRealGoals = rWinner === 'HOME' ? rHome : rAway;
    const winningPredGoals = rWinner === 'HOME' ? pHome : pAway;

    const losingRealGoals = rWinner === 'HOME' ? rAway : rHome;
    const losingPredGoals = rWinner === 'HOME' ? pAway : pHome;

    const realDiff = rHome - rAway;
    const predDiff = pHome - pAway;

    // Regra 2: Acertar vencedor e número de gols do vencedor
    if (winningRealGoals === winningPredGoals) {
      return { points: 6, reason: "Acertou vencedor e gols do vencedor" };
    }

    // Regra 3: Acertar vencedor e número de gols do perdedor
    if (losingRealGoals === losingPredGoals) {
      return { points: 6, reason: "Acertou vencedor e gols do perdedor" };
    }

    // Regra 4: Acertar vencedor e saldo de gols
    if (realDiff === predDiff) {
      return { points: 4, reason: "Acertou vencedor e saldo de gols" };
    }

    // Regra 5: Acertar somente vencedor
    return { points: 3, reason: "Acertou vencedor" };
  } else {
    // Errou o vencedor.
    // Mas se o usuário acertou os gols de um dos times:
    if (pHome === rHome || pAway === rAway) {
      return { points: 1, reason: "Acertou gols de um dos times" };
    }
    return { points: 0, reason: "Não pontuou" };
  }
}

/**
 * Bateria de testes automática do cálculo de pontuação.
 * Executa todos os cenários de testes solicitados e imprime no console os resultados.
 */
export function runScoringTests(): { passed: number; total: number; success: boolean } {
  const testCases = [
    {
      title: "1. Placar Exato (Vitória Mandante)",
      prediction: { homeGoals: 2, awayGoals: 1 },
      result: { homeGoals: 2, awayGoals: 1 },
      expectedPoints: 9,
      expectedReason: "Placar exato"
    },
    {
      title: "2. Placar Exato (Empate)",
      prediction: { homeGoals: 1, awayGoals: 1 },
      result: { homeGoals: 1, awayGoals: 1 },
      expectedPoints: 9,
      expectedReason: "Placar exato"
    },
    {
      title: "3. Acertou Vencedor e Gols do Vencedor",
      prediction: { homeGoals: 2, awayGoals: 0 },
      result: { homeGoals: 2, awayGoals: 1 },
      expectedPoints: 6,
      expectedReason: "Acertou vencedor e gols do vencedor"
    },
    {
      title: "4. Acertou Vencedor e Gols do Perdedor",
      prediction: { homeGoals: 3, awayGoals: 1 },
      result: { homeGoals: 2, awayGoals: 1 },
      expectedPoints: 6,
      expectedReason: "Acertou vencedor e gols do perdedor"
    },
    {
      title: "5. Acertou Vencedor e Saldo de Gols",
      prediction: { homeGoals: 3, awayGoals: 1 },
      result: { homeGoals: 2, awayGoals: 0 },
      expectedPoints: 4,
      expectedReason: "Acertou vencedor e saldo de gols"
    },
    {
      title: "6. Acertou somente Vencedor",
      prediction: { homeGoals: 4, awayGoals: 1 },
      result: { homeGoals: 2, awayGoals: 1 },
      expectedPoints: 3,
      expectedReason: "Acertou vencedor"
    },
    {
      title: "7. Acertou Empate (Errou Gols)",
      prediction: { homeGoals: 2, awayGoals: 2 },
      result: { homeGoals: 1, awayGoals: 1 },
      expectedPoints: 6,
      expectedReason: "Acertou empate"
    },
    {
      title: "8. Errou Vencedor - Acertou Gols Mandante",
      prediction: { homeGoals: 1, awayGoals: 2 },
      result: { homeGoals: 1, awayGoals: 1 },
      expectedPoints: 1,
      expectedReason: "Acertou gols de um dos times"
    },
    {
      title: "9. Errou Vencedor - Acertou Gols Visitante",
      prediction: { homeGoals: 3, awayGoals: 1 },
      result: { homeGoals: 0, awayGoals: 1 },
      expectedPoints: 1,
      expectedReason: "Acertou gols de um dos times"
    },
    {
      title: "10. Sem palpite",
      prediction: null,
      result: { homeGoals: 1, awayGoals: 1 },
      expectedPoints: 0,
      expectedReason: "Sem palpite"
    },
    {
      title: "11. Jogo Não Encerrado",
      prediction: { homeGoals: 2, awayGoals: 2 },
      result: null,
      expectedPoints: 0,
      expectedReason: "Jogo não encerrado"
    },
    {
      title: "12. Erro Completo",
      prediction: { homeGoals: 0, awayGoals: 3 },
      result: { homeGoals: 2, awayGoals: 1 },
      expectedPoints: 0,
      expectedReason: "Não pontuou"
    }
  ];

  console.log("====================================================");
  console.log("🔵 INICIANDO BATERIA DE TESTES DO CÁLCULO DE PONTUAÇÃO");
  console.log("====================================================");

  let passed = 0;
  testCases.forEach((t) => {
    const res = calculateScore(t.prediction, t.result);
    const isSuccess = res.points === t.expectedPoints && res.reason === t.expectedReason;
    
    if (isSuccess) {
      passed++;
      console.log(`%c💚 [PASS] ${t.title}`, "color: #10b981; font-weight: bold;");
    } else {
      console.error(`💥 [FAIL] ${t.title}`);
      console.error(`   Esperado: ${t.expectedPoints} pts (${t.expectedReason})`);
      console.error(`   Obtido:   ${res.points} pts (${res.reason})`);
    }
  });

  console.log("====================================================");
  console.log(`📊 RESULTADO DOS TESTES: ${passed}/${testCases.length} PASSOU.`);
  console.log("====================================================");

  return {
    passed,
    total: testCases.length,
    success: passed === testCases.length
  };
}
