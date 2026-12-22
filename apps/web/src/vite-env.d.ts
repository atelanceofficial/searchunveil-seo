/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Where SearchUnveil runs with its server, for a copy built without one, such as the
   * standalone file: reviews by address are handed over there. Optional; https:// only.
   */
  readonly VITE_ONLINE_URL?: string;
  /** Public operator contact and privacy notice. Never include credentials. */
  readonly VITE_OPERATOR_NOTICE_URL?: string;
}
