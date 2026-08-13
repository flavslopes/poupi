import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Dindim } from '@/components/dindim';
import { Screen } from '@/components/ui/screen';
import { getCategory } from '@/constants/categories';
import { useAuth } from '@/contexts/auth-context';
import { useFinance } from '@/contexts/finance-context';
import { colors, fontSize, radius, shadow, spacing } from '@/theme';
import { firstName, formatCurrency } from '@/utils/format';

interface Message {
  id: string;
  sender: 'user' | 'dindim';
  text: string;
  timestamp: string;
}

const QUICK_QUESTIONS = [
  '📊 Como está minha saúde financeira este mês?',
  '🎯 Qual o status das minhas metas?',
  '💡 Me dá uma dica para economizar!',
  '💸 Em qual categoria mais gastei?',
];

export default function ChatDindimScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { summary, transactions, goals } = useFinance();
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);

  const bottomPadding = Math.max(insets.bottom + 8, Platform.OS === 'android' ? 52 : 24);

  const name = user?.name ? firstName(user.name) : 'amigo(a)';

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'dindim',
      text: `Oi, ${name}! 🐷 Eu sou o Dindim, seu assistente financeiro! Como posso te ajudar a cuidar do seu dinheiro hoje?`,
      timestamp: formatTime(new Date()),
    },
  ]);
  const [inputText, setInputText] = useState('');

  function formatTime(date: Date) {
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function generateDindimResponse(userQuery: string): string {
    const query = userQuery.toLowerCase();

    // Dica para economizar / Saúde financeira
    if (query.includes('dica') || query.includes('economizar') || query.includes('poupar')) {
      if (summary.expense > summary.income && summary.income > 0) {
        return `Atenção, ${name}! Seus gastos deste mês (${formatCurrency(summary.expense)}) superaram sua renda (${formatCurrency(summary.income)}). Tente identificar gastos não essenciais para cortar essa semana!`;
      }
      if (summary.balance > 0) {
        return `Uma excelente dica: separe pelo menos 10% da sua renda (${formatCurrency(summary.income * 0.1)}) assim que receber! Mova esse valor direto para uma das suas metas do Poupi! 🚀`;
      }
      return `Dica do Dindim: Anote cada pequeno gasto do dia a dia (aquele cafezinho ou aplicativo de transporte). No fim do mês eles fazem uma grande diferença! 😉`;
    }

    // Saúde financeira / resumo do mês
    if (query.includes('saúde') || query.includes('mês') || query.includes('resumo') || query.includes('como est')) {
      const balanceText = formatCurrency(summary.balance);
      const incomeText = formatCurrency(summary.income);
      const expenseText = formatCurrency(summary.expense);

      if (summary.income === 0 && summary.expense === 0) {
        return `Você ainda não registrou movimentações este mês! Adicione suas receitas e despesas no botão '+' para eu analisar seu saldo!`;
      }

      let mood = 'muito bem';
      if (summary.balance < 0) mood = 'em alerta vermelho 🚨';
      else if (summary.expense > summary.income * 0.8) mood = 'um pouco apertada ⚠️';
      else mood = 'super saudável! 🎉';

      return `Aqui está o raio-X do seu mês, ${name}:\n\n• Renda: ${incomeText}\n• Gastos: ${expenseText}\n• Saldo atual: ${balanceText}\n\nSua situação está ${mood}`;
    }

    // Metas
    if (query.includes('meta') || query.includes('guardar') || query.includes('objetivo')) {
      if (goals.length === 0) {
        return `Você ainda não criou nenhuma meta! Que tal criar uma agora mesmo? Pode ser para uma viagem, reserva de emergência ou compras! 🎯`;
      }
      const activeGoals = goals.filter((g) => g.savedAmount < g.targetAmount);
      const completedGoals = goals.filter((g) => g.savedAmount >= g.targetAmount);

      let response = `Você tem ${goals.length} meta(s):\n`;
      if (completedGoals.length > 0) {
        response += `\n🏆 ${completedGoals.length} meta(s) já alcançada(s)! Parabéns!`;
      }
      if (activeGoals.length > 0) {
        response += `\n📌 Em andamento:`;
        activeGoals.forEach((g) => {
          const percent = Math.round((g.savedAmount / g.targetAmount) * 100);
          response += `\n• ${g.title}: ${formatCurrency(g.savedAmount)} de ${formatCurrency(g.targetAmount)} (${percent}%)`;
        });
      }
      return response;
    }

    // Categorias de gastos / Maior gasto
    if (query.includes('categoria') || query.includes('gasto') || query.includes('gastei') || query.includes('onde')) {
      const expenses = transactions.filter((t) => t.type === 'expense');
      if (expenses.length === 0) {
        return `Você ainda não tem despesas cadastradas este mês!`;
      }
      const totalsByCategory: Record<string, number> = {};
      expenses.forEach((t) => {
        const catLabel = getCategory(t.categoryId).label;
        totalsByCategory[catLabel] = (totalsByCategory[catLabel] || 0) + t.amount;
      });

      const sorted = Object.entries(totalsByCategory).sort((a, b) => b[1] - a[1]);
      const [topCategory, topAmount] = sorted[0];

      return `Sua maior categoria de gastos é **${topCategory}** com ${formatCurrency(topAmount)}. No total, você registrou ${expenses.length} despesa(s) este mês!`;
    }

    // Resposta padrão
    return `Entendi! Estou sempre aqui para te ajudar com seu planejamento financeiro. Você pode me perguntar sobre seus gastos, saldo do mês, metas de economia ou pedir dicas! 🐷💚`;
  }

  function handleSend(textToSend?: string) {
    const messageText = textToSend || inputText;
    if (!messageText.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: messageText.trim(),
      timestamp: formatTime(new Date()),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');

    // Resposta simulada do Dindim com pequeno delay
    setTimeout(() => {
      const dindimMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'dindim',
        text: generateDindimResponse(messageText),
        timestamp: formatTime(new Date()),
      };
      setMessages((prev) => [...prev, dindimMsg]);
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 600);
  }

  return (
    <Screen padded={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}>
        {/* Header do Chat */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.ink} />
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Dindim pose="front" size={40} animated={false} />
            <View>
              <Text style={styles.headerTitle}>Dindim AI</Text>
              <Text style={styles.headerSubtitle}>Seu assistente financeiro</Text>
            </View>
          </View>
        </View>

        {/* Lista de Mensagens */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <View
              style={[
                styles.messageBubbleContainer,
                item.sender === 'user' ? styles.userContainer : styles.dindimContainer,
              ]}>
              {item.sender === 'dindim' && (
                <View style={styles.avatarWrapper}>
                  <Dindim pose="front" size={32} animated={false} />
                </View>
              )}
              <View
                style={[
                  styles.bubble,
                  item.sender === 'user' ? styles.userBubble : styles.dindimBubble,
                ]}>
                <Text
                  style={[
                    styles.messageText,
                    item.sender === 'user' ? styles.userText : styles.dindimText,
                  ]}>
                  {item.text}
                </Text>
                <Text
                  style={[
                    styles.timeText,
                    item.sender === 'user' ? styles.userTime : styles.dindimTime,
                  ]}>
                  {item.timestamp}
                </Text>
              </View>
            </View>
          )}
        />

        {/* Sugestões de perguntas rápidas */}
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>Perguntas rápidas:</Text>
          <FlatList
            horizontal
            data={QUICK_QUESTIONS}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.suggestionsList}
            renderItem={({ item }) => (
              <Pressable style={styles.chip} onPress={() => handleSend(item)}>
                <Text style={styles.chipText}>{item}</Text>
              </Pressable>
            )}
          />
        </View>

        {/* Campo de Entrada de Texto */}
        <View style={[styles.inputContainer, { paddingBottom: bottomPadding }]}>
          <TextInput
            style={styles.input}
            placeholder="Pergunte algo ao Dindim..."
            placeholderTextColor={colors.muted}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => handleSend()}
            returnKeyType="send"
          />
          <Pressable
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={() => handleSend()}
            disabled={!inputText.trim()}>
            <Ionicons name="send" size={18} color={colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerTitle: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.ink,
  },
  headerSubtitle: {
    fontSize: fontSize.xs,
    color: colors.green,
    fontWeight: '600',
  },
  messageList: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  messageBubbleContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
    marginVertical: spacing.xs,
  },
  userContainer: {
    justifyContent: 'flex-end',
  },
  dindimContainer: {
    justifyContent: 'flex-start',
  },
  avatarWrapper: {
    marginBottom: 4,
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  userBubble: {
    backgroundColor: colors.green,
    borderBottomRightRadius: radius.sm,
  },
  dindimBubble: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  messageText: {
    fontSize: fontSize.sm,
    lineHeight: 22,
  },
  userText: {
    color: colors.white,
    fontWeight: '500',
  },
  dindimText: {
    color: colors.ink,
  },
  timeText: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  userTime: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  dindimTime: {
    color: colors.muted,
  },
  suggestionsContainer: {
    paddingVertical: spacing.xs,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  suggestionsTitle: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.muted,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xs,
  },
  suggestionsList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
  chip: {
    backgroundColor: colors.greenSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.greenBorder,
  },
  chipText: {
    fontSize: fontSize.xs,
    color: colors.greenDeep,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.sm,
    color: colors.ink,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.muted,
    opacity: 0.5,
  },
});
