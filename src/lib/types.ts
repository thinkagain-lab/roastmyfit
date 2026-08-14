export type RoastRequest = {
  image: string;
};

export type RoastPayload = {
  teaser: string;
  fullRoast: string;
  dripScore: number;
  styleTips: string[];
  vibeTag: string;
  mock?: boolean;
};

export type RoastTeaserResponse = {
  id: string;
  teaser: string;
  vibeTag: string;
  locked: true;
  unlockToken: string;
  mock?: boolean;
};

export type RoastUnlockResponse = RoastPayload & {
  id: string;
  unlocked: true;
};

export type PaymentProvider = "mock" | "razorpay" | "stripe";
