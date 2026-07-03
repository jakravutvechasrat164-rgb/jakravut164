import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  query, 
  orderBy,
  getDocFromServer
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "./firebaseAuth";
import { CalculationLog } from "./types";

// Connection test as required by Firebase integration guidelines
export async function testFirestoreConnection() {
  const path = "test/connection";
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration. Client is offline.");
    }
  }
}

/**
 * Fetch all calculation logs for a given user from Firestore
 */
export async function fetchUserLogs(userId: string): Promise<CalculationLog[]> {
  const path = `users/${userId}/calculations`;
  try {
    const q = query(collection(db, path), orderBy("updatedAt", "desc"));
    const snapshot = await getDocs(q);
    const logs: CalculationLog[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      logs.push({
        id: data.id,
        date: data.date,
        processName: data.processName,
        materialType: data.materialType,
        inputWeight: data.inputWeight,
        productWeight: data.productWeight,
        wasteWeight: data.wasteWeight,
        recoveredWeight: data.recoveredWeight,
        yieldPercent: data.yieldPercent,
        wastePercent: data.wastePercent,
        recoveryPercent: data.recoveryPercent,
        unit: data.unit,
        eFactor: data.eFactor,
        analysis: data.analysis,
        materialCost: data.materialCost,
        trueCostPerUnit: data.trueCostPerUnit,
        spreadsheetSynced: data.spreadsheetSynced || false,
        spreadsheetId: data.spreadsheetId,
        sheetUrl: data.sheetUrl,
      });
    });
    return logs;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

/**
 * Save or update a calculation log in Firestore
 */
export async function saveLogToFirestore(userId: string, log: CalculationLog): Promise<void> {
  const path = `users/${userId}/calculations`;
  const docRef = doc(db, path, log.id);
  
  try {
    const now = new Date();
    const payload = {
      ...log,
      userId,
      createdAt: log.createdAt || now.toISOString(),
      updatedAt: now.toISOString(),
    };
    
    // Clean up undefined properties to keep Firestore clean and avoid errors
    Object.keys(payload).forEach(key => {
      if ((payload as any)[key] === undefined) {
        delete (payload as any)[key];
      }
    });

    await setDoc(docRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${path}/${log.id}`);
  }
}

/**
 * Delete a calculation log from Firestore
 */
export async function deleteLogFromFirestore(userId: string, logId: string): Promise<void> {
  const path = `users/${userId}/calculations`;
  const docRef = doc(db, path, logId);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${path}/${logId}`);
  }
}
