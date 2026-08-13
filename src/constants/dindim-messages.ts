import type { MonthSummary } from '@/types';

/**
 * As falas do Dindim mudam conforme a situação financeira do mês.
 * Tudo em um só lugar para ficar fácil de ajustar o tom de voz do app.
 */
export function dindimTip(summary: MonthSummary, hasGoals: boolean): string {
  if (summary.income === 0 && summary.expense === 0) {
    return 'Oi! Registre sua primeira entrada ou gasto e eu começo a cuidar do seu dinheiro. 🐷';
  }

  if (summary.balance < 0) {
    return 'Este mês você gastou mais do que recebeu. Bora olhar juntos onde dá para cortar?';
  }

  if (summary.savingsRate >= 30) {
    return `Uau! Você guardou ${Math.round(summary.savingsRate)}% do que recebeu. Continua assim!`;
  }

  if (summary.savingsRate >= 10) {
    return `Você está guardando ${Math.round(summary.savingsRate)}% da sua renda. Que tal chegar em 20%?`;
  }

  if (!hasGoals) {
    return 'Crie uma meta para dar um destino ao dinheiro que sobrar. Fica bem mais fácil poupar!';
  }

  return 'Sobrou pouquinho este mês. Pequenos cortes já fazem diferença no fim!';
}

export const EMPTY_TRANSACTIONS = 'Nada por aqui ainda. Toque em “+” e registre seu primeiro lançamento.';
export const EMPTY_GOALS = 'Que tal criar sua primeira meta? Pode ser uma viagem, uma reserva ou um sonho.';

/** Frase curta que aparece ao concluir uma meta. */
export const GOAL_COMPLETED = 'Meta batida! O Dindim está orgulhoso de você. 🎉';
