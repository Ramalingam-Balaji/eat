import { Baby, Dumbbell, HeartPulse, Leaf, Scale, Users } from "lucide-react";

// Choices on the Protein Ambassador application form.
export const occupations = [
  "Fitness Trainer",
  "Nutritionist / Dietitian",
  "Student",
  "Healthcare Professional",
  "Working Professional",
  "Business Owner",
  "Homemaker",
  "Community Organizer",
  "Other",
];

export const experienceLevels = ["Less than 1 Year", "1 – 3 Years", "3 – 5 Years", "5 – 10 Years", "More than 10 Years"];

// `clubInterest` is the matching choice on the join form. It is used when
// someone applies before joining, so the club details are not asked twice.
export const ambassadorInterests = [
  { label: "Fitness & Muscle Building", icon: Dumbbell, clubInterest: "Fitness & Health" },
  { label: "Weight Management", icon: Scale, clubInterest: "Weight Management" },
  { label: "Family Nutrition", icon: Users, clubInterest: "Family Nutrition" },
  { label: "Kids Nutrition", icon: Baby, clubInterest: "Family Nutrition" },
  { label: "Women's Health", icon: HeartPulse, clubInterest: "Healthy Living" },
  { label: "Healthy Aging", icon: Leaf, clubInterest: "Healthy Living" },
];
