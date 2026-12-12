/** 조건부 클래스 이름을 공백으로 잇는다. 문자열이 아닌 값(false · null · undefined · 0)과 '' 는 건너뛴다. */
export function cn(...parts: unknown[]): string {
  return parts.filter((part): part is string => typeof part === 'string' && part !== '').join(' ')
}
