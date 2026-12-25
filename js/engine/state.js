import { readSave, writeSave, clearSave } from "./storage.js";

const freshState = () => ({
  introSeen: false,
  completed: [],
  fragments: [],
  found: []
});

export function createState(editionId) {
  let data = { ...freshState(), ...readSave(editionId) };
  const save = () => writeSave(editionId, data);

  return {
    get introSeen() { return data.introSeen; },
    get fragmentCount() { return data.fragments.length; },
    markIntroSeen() {
      data.introSeen = true;
      save();
    },
    isCompleted(levelId) {
      return data.completed.includes(levelId);
    },
    isUnlocked(levels, index) {
      return index === 0 || data.completed.includes(levels[index - 1].id);
    },
    completeLevel(levelId) {
      if (!data.completed.includes(levelId)) {
        data.completed.push(levelId);
        data.fragments.push(levelId);
        save();
      }
    },
    reset() {
      clearSave(editionId);
      data = freshState();
    }
  };
}