export type ItemType = "lost" | "found";
export type ItemStatus = "active" | "resolved";

export interface LostFoundItem {
  id: string;
  title: string;
  type: ItemType;
  category: string;
  location: string;
  date: string;
  description: string;
  contact: string;
  reward?: string;
  reporter: string;
  status: ItemStatus;
}

export const ITEM_CATEGORIES = [
  "Electronics",
  "Keys & Badges",
  "Wallets & Cards",
  "Bags & Backpacks",
  "Documents",
  "Accessories",
  "Other",
] as const;
