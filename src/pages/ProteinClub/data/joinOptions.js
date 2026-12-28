import { Apple, Dumbbell, HeartPulse, Leaf } from "lucide-react";

// Choices on the join form and the Edit Profile page.
export const clubCities = [
  "Visakhapatnam, AP",
  "Hyderabad, TS",
  "Bengaluru, KA",
  "Chennai, TN",
  "Vijayawada, AP",
  "Mumbai, MH",
  "Delhi NCR",
  "Pune, MH",
  "Coimbatore, TN",
];

export const clubInterests = [
  { label: "Fitness & Health", icon: Dumbbell },
  { label: "Family Nutrition", icon: Apple },
  { label: "Weight Management", icon: HeartPulse },
  { label: "Healthy Living", icon: Leaf },
];

// Communities (by slug) recommended first for each interest.
export const interestCommunities = {
  "Fitness & Health": ["build-muscle", "women-protein"],
  "Family Nutrition": ["family-nutrition", "kids-nutrition"],
  "Weight Management": ["weight-management"],
  "Healthy Living": ["healthy-living-50", "vegetarian-protein"],
};
