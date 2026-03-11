import { collection, doc, getDoc, getDocs, limit, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import HomeClient from "./HomeClient";

// Cache this entire page for 60 seconds (Incremental Static Regeneration).
// This reduces thousands of direct Firebase reads into 1 read per minute.
export const revalidate = 60;

// Helper to remove non-serializable fields (like Firebase Timestamps) before passing to Client Components
function serializeData(data: any): any {
  if (!data) return data;
  const { createdAt, updatedAt, lastUpdated, ...rest } = data;
  // If we need to deeply serialize, we can, but our fields are flat at the root mostly.
  return rest;
}

export default async function HomePage() {
  let websiteSettings = null;
  let categoriesList: any[] = [];
  let productsList: any[] = [];

  try {
    // 1. Fetch Website Settings
    const settingsDoc = await getDoc(doc(db, "settings", "website"));
    if (settingsDoc.exists()) {
      websiteSettings = serializeData(settingsDoc.data());
    }

    // 2. Fetch Categories
    const categoriesQuery = query(collection(db, "categories"));
    const categoriesSnapshot = await getDocs(categoriesQuery);
    categoriesList = categoriesSnapshot.docs
      .map(doc => ({ id: doc.id, ...serializeData(doc.data()) }))
      .filter((c: any) => c.isActive)
      .sort((a: any, b: any) => a.order - b.order);

    if (categoriesList.length === 0) {
      // No categories in DB, leave empty or handle as needed
    }

    // 3. Fetch Initial Products feed
    const q = query(collection(db, "products"), limit(8));
    const querySnapshot = await getDocs(q);
    productsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...serializeData(doc.data()) }));

    if (productsList.length === 0) {
      // No products in DB, leave empty or handle as needed
    }

  } catch (error) {
    console.error("Error fetching homepage data for ISR:", error);
  }

  return (
    <HomeClient 
      initialWebsiteSettings={websiteSettings}
      initialCategories={categoriesList}
      initialProducts={productsList}
    />
  );
}
