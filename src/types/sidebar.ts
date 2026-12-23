export type SidebarView =
  | { name: "campaigns" }
  | { name: "new-campaign" }
  | { name: "campaign-detail"; campaignId: string }
  | { name: "accounts" }
  | { name: "license" };

export interface SidebarProps {
  onClose: () => void;
}
