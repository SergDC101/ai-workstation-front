/**
 * Палитра для карточек внутри одной страницы.
 * Все цвета насыщенные, но не ядовитые.
 */
const PALETTE = [
  { from: '#F97316', to: '#EA580C' }, // оранжевый
  { from: '#1E40AF', to: '#1E3A8A' }, // тёмно-синий
  { from: '#8B5CF6', to: '#7C3AED' }, // фиолетовый
  { from: '#10B981', to: '#059669' }, // изумрудный
  { from: '#0EA5E9', to: '#0284C7' }, // бирюзовый
  { from: '#EC4899', to: '#DB2777' }, // розовый
  { from: '#F59E0B', to: '#D97706' }, // янтарный
  { from: '#6366F1', to: '#4F46E5' }, // индиго
]

/**
 * Простой хеш строки → индекс палитры.
 * Один и тот же uuid всегда даёт один и тот же цвет.
 */
function hashToIndex(str: string, mod: number): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash) % mod
}

export function getCardColor(seed: string): { from: string; to: string } {
  return PALETTE[hashToIndex(seed, PALETTE.length)]!
}

/**
 * Возвращает id уникального градиента для SVG <linearGradient>.
 * Важно: id должен быть уникален на странице, иначе SVG
 * будет ссылаться на первый попавшийся градиент.
 */
export function getGradientId(prefix: string, seed: string): string {
  return `${prefix}-${hashToIndex(seed, 100000)}`
}

/**
 * Выбор геометрии — тоже по хешу.
 */
export type PatternKind = 'circles' | 'diagonals' | 'hexagon' | 'dots' | 'waves'

const PATTERNS: PatternKind[] = ['circles', 'diagonals', 'hexagon', 'dots', 'waves']

export function getCardPattern(seed: string): PatternKind {
  return PATTERNS[hashToIndex(seed, PATTERNS.length)]!
}