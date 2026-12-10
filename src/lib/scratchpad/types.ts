export interface ScratchpadState {
  text: string;
  lastLocalSaveContent: string | null;
}

export const DEFAULT_SCRATCHPAD_STATE: ScratchpadState = {
  text: "",
  lastLocalSaveContent: null,
};
