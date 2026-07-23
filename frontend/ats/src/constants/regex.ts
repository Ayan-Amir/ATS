export const REGEX = {
  /** True when the string has leading or trailing whitespace. */
  LEADING_OR_TRAILING_WHITESPACE: /^\s|\s$/,
  /** True when the string contains at least one non-whitespace character. */
  NON_WHITESPACE: /\S/,
  /** True when the string is empty or digits only. */
  DIGITS_ONLY: /^\d*$/,
  /** True when the string is empty or digits only without a leading zero. */
  DIGITS_ONLY_NO_LEADING_ZERO: /^(?!0)\d*$/,
} as const;
