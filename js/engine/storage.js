const keyFor = (editionId) => `constellations:${editionId}`;

export function readSave(editionId) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(editionId)));
  } catch (error) {
    console.warn("Could not read the save.", error);
    return null;
  }
}

export function writeSave(editionId, data) {
  try {
    localStorage.setItem(keyFor(editionId), JSON.stringify(data));
  } catch (error) {
    console.warn("Could not save progress.", error);
  }
}

export function clearSave(editionId) {
  try {
    localStorage.removeItem(keyFor(editionId));
  } catch (error) {
    console.warn("Could not clear the save.", error);
  }
}