export const HTTP_STATUS = {
  UNAUTHORIZED: 401,
} as const;

export const GET = 'get';
export const POST = 'post';
export const PUT = 'put';
export const DELETE = 'delete';

export const TYPE_OF = {
  OBJECT: 'object',
  STRING: 'string',
} as const;

export const isString = (value: unknown): value is string => typeof value === TYPE_OF.STRING;

export const TOAST_VARIANT = {
  SUCCESS: 'success',
  ERROR: 'error',
} as const;

export const TOAST = {
  AUTO_CLOSE_MS: 4500,
  MAX_VISIBLE: 4,
} as const;

export const KEYBOARD_KEY = {
  ARROW_RIGHT: 'ArrowRight',
  ARROW_LEFT: 'ArrowLeft',
} as const;

export const CANDIDATE_LOGIN_PREVIEW_CAPTIONS = [
  { id: 'status', label: 'Status', text: 'See exactly where you stand.' },
  { id: 'actions', label: 'Actions', text: 'Pick a time, upload what\u2019s needed.' },
  { id: 'offers', label: 'Offers', text: 'Get the good news first.' },
] as const;

export const CANDIDATE_LOGIN_SLIDE_IDS = ['status', 'actions', 'offer'] as const;

export const CANDIDATE_LOGIN_PREVIEW_DOT_LABELS = [
  'application status',
  'pending actions',
  'offers and next steps',
] as const;
