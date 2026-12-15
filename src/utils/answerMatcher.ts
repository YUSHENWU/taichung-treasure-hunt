/**
 * 將字串進行正規化處理：
 * 1. 去除前後空白
 * 2. 全形英數符號與全形空白轉為半形
 * 3. 連續空白合併為單一空白
 * 4. 英文字母統一轉為小寫
 */
export function normalizeAnswer(raw: string): string {
  const halfWidth = raw
    .replace(/\u3000/g, ' ')
    .replace(/[\uFF01-\uFF5E]/g, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) - 0xfee0)
    );

  return halfWidth.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * 智慧比對玩家輸入與題庫接受的多組正確答案
 */
export function isAnswerCorrect(
  userInput: string,
  acceptedAnswers: string[]
): boolean {
  const normalizedInput = normalizeAnswer(userInput);
  if (!normalizedInput) return false;

  return acceptedAnswers.some(
    (ans) => normalizeAnswer(ans) === normalizedInput
  );
}
