// What the page shows for each role: a plain name, and a few example questions.
//
// This is only to help people get started. It gives nobody any access: the CRUD API checks every
// request, so clicking (or typing) a question you have no right to ask just gets a polite "no".

import { Me } from "./api";

const EVERYONE = [
  "How many sick days did I take this year?",
  "What is my current salary?",
  "How many days of annual leave do I get?",
];

const MANAGER = [
  "Who is in my team?",
  "What leave is waiting for me to decide?",
  "How many sick days did my team take this year?",
];

const ANALYST = [
  "What is the average salary by department?",
  "How many sick days were taken per month this year?",
  "How many people work here?",
];

const HR = [
  "What is the average salary by department?",
  "Who is Leila Ali's manager?",
  "How many people left in 2026?",
];

// The examples for this user: the ones for their role first, then the ones for everyone.
export function examplesFor(role: string | null): string[] {
  if (role === "manager") {
    return [...MANAGER, ...EVERYONE];
  }
  if (role === "analyst") {
    return [...ANALYST, ...EVERYONE];
  }
  if (role === "hr" || role === "admin") {
    return [...HR, ...EVERYONE];
  }
  return EVERYONE;
}

export function roleName(role: string | null): string {
  if (role === null) {
    return "Superuser";
  }
  if (role === "hr") {
    return "HR";
  }
  return role[0].toUpperCase() + role.slice(1); // "manager" -> "Manager"
}

// GET /me has no name, but emails are made from it: "adam.thomas2@..." -> "Adam Thomas"
export function nameFromEmail(me: Me): string {
  const beforeAt = me.email.split("@")[0].replace(/[0-9]/g, "");
  const words = beforeAt.split(".").filter((word) => word !== "");
  return words.map((word) => word[0].toUpperCase() + word.slice(1)).join(" ") || me.email;
}
