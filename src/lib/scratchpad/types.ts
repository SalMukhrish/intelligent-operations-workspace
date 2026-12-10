export interface ScratchpadState {
  text: string;
  linkedInboxId: string | null;
  spaceId: string | null;
  spaceName: string | null;
  lastSavedContent: string | null;
  lastSavedSpaceId: string | null;
  lastSavedSpaceName: string | null;
  lastLocalSaveContent: string | null;
}

export const DEFAULT_SCRATCHPAD_STATE: ScratchpadState = {
  text: "",
  linkedInboxId: null,
  spaceId: null,
  spaceName: null,
  lastSavedContent: null,
  lastSavedSpaceId: null,
  lastSavedSpaceName: null,
  lastLocalSaveContent: null,
};
