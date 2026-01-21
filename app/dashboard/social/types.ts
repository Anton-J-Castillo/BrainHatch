export interface GroupPermissions {
  kick: boolean;
  manageRoles: boolean;
  editGroup: boolean;
}

export interface GroupRole {
  id: string;
  name: string;
  order: number;
  permissions: GroupPermissions;
}

export interface Friend {
  id: string;
  friend: {
    id: string;
    name: string | null;
    image: string | null;
    equippedBorderUrl?: string | null;
  };
}

export interface IncomingRequest {
  id: string;
  sender: {
    id: string;
    name: string | null;
    image: string | null;
    equippedBorderUrl?: string | null;
  };
}

export interface StudyGroup {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  members: {
    user: {
      id: string;
      name: string | null;
      image: string | null;
    };
  }[];
  roles: GroupRole[];
}

export interface Conversation {
  id: string;
  isGroup?: boolean;
  name?: string | null;
  image?: string | null;
  studyGroupId?: string | null;
  studyGroup?: {
    id: string;
    name: string;
    image: string | null;
  } | null;
  members: {
    userId: string;
    user: {
      id: string;
      name: string | null;
      image: string | null;
      equippedBannerId?: string | null;
      equippedBorderId?: string | null;
      equippedBadgeIds?: string[];
      usernameEffect?: string | null;
      inventory?: {
        item: {
          id: string;
          imageUrl: string;
          type: string;
        };
      }[];
    };
  }[];
  messages: {
    content: string;
    createdAt: Date;
  }[];
  hasUnread?: boolean;
}

export type TradeItem = {
  inventoryId: string;
  itemId: string;
  name: string;
  imageUrl: string;
  value: number;
  type: string;
  rarity?: string;
  badgeText?: string | null;
  badgeIcon?: string | null;
  badgeConfig?: unknown;
};

export interface Trade {
  id: string;
  senderId: string;
  receiverId: string;
  status: string;
  senderItems: TradeItem[];
  receiverItems: TradeItem[];
  senderValue: number;
  receiverValue: number;
  isCounterOffer: boolean;
  originalTradeId: string | null;
  createdAt: Date;
  expiresAt: Date;
  sender?: {
    id: string;
    name: string | null;
    image: string | null;
  };
  receiver?: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

export interface SocialData {
  friends: Friend[];
  incomingRequests: IncomingRequest[];
  sentRequests: unknown[];
  conversations: Conversation[];
  studyGroups: StudyGroup[];
  incomingTrades: Trade[];
  outgoingTrades: Trade[];
}
