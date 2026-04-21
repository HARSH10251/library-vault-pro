import { db } from './firebase';
import { collection, getDocs, setDoc, doc, writeBatch, query, where } from 'firebase/firestore';

// In-Memory fallback to prevent crashing and allow testing without `.env`
const mockState = {
  library_assets: []
};

// We save to localStorage so refreshes don't lose data
const loadMock = () => {
    try {
        const stored = localStorage.getItem('library_assets');
        if (stored) mockState.library_assets = JSON.parse(stored);
    } catch(e) {}
}
const saveMock = () => {
    localStorage.setItem('library_assets', JSON.stringify(mockState.library_assets));
}
loadMock();

// Real implementation with mock fallback mapping
export const getLibraryAssets = async () => {
  if (db) {
    const q = collection(db, "library_assets");
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ isbn: d.id, ...d.data() }));
  }
  return [...mockState.library_assets];
};

export const batchAddAssets = async (assets) => {
  if (db) {
    const batch = writeBatch(db);
    assets.forEach(asset => {
      const docRef = doc(db, 'library_assets', asset.isbn); // using isbn as document path as prescribed
      batch.set(docRef, asset);
    });
    await batch.commit();
  } else {
    // Upsert logic for mock
    for (const asset of assets) {
      const existingIdx = mockState.library_assets.findIndex(a => a.isbn === asset.isbn);
      if (existingIdx > -1) mockState.library_assets[existingIdx] = {...mockState.library_assets[existingIdx], ...asset}; // merge
      else mockState.library_assets.push(asset);
    }
    saveMock();
  }
};

export const updateAsset = async (isbn, data) => {
  if (db) {
    const docRef = doc(db, 'library_assets', isbn);
    await setDoc(docRef, data, { merge: true });
  } else {
    const existingIdx = mockState.library_assets.findIndex(a => a.isbn === isbn);
    if (existingIdx > -1) {
        mockState.library_assets[existingIdx] = { ...mockState.library_assets[existingIdx], ...data };
        saveMock();
    }
  }
}

export const purgeUploadSession = async (uploadID) => {
  if (db) {
    const q = query(collection(db, 'library_assets'), where('uploadID', '==', uploadID));
    const snapshot = await getDocs(q);
    const batch = writeBatch(db);
    snapshot.docs.forEach(docSnap => batch.delete(docSnap.ref));
    await batch.commit();
  } else {
    mockState.library_assets = mockState.library_assets.filter(a => a.uploadID !== uploadID);
    saveMock();
  }
};
