// Turns the agent's tool names into plain words: "get_my_leave" -> "your leave".
// The page shows them under each answer, so people can see where it came from.

const PLAIN_WORDS: Record<string, string> = {
  get_my_profile: "your profile",
  get_my_leave: "your leave",
  get_my_salary: "your salary",
  get_my_reviews: "your reviews",
  get_my_team: "your team",
  get_team_leave: "your team's leave",
  search_employees: "employee search",
  get_employee: "employee record",
  search_policies: "company policies",
  get_roles: "roles and permissions",
  get_analytics: "company numbers",
  submit_leave_request: "leave request",
  cancel_leave_request: "leave cancellation",
  approve_leave_request: "leave approval",
  reject_leave_request: "leave rejection",
  update_employee_salary: "salary change",
  terminate_employee: "termination",
  change_employee_role: "role change",
  change_employee_manager: "manager change",
};

// ["get_my_leave", "get_my_leave"] -> "your leave" (each one only once).
// A new tool that is not in the list yet is shown by its own name.
export function describeTools(tools: string[]): string {
  const words = tools.map((tool) => PLAIN_WORDS[tool] ?? tool);
  return [...new Set(words)].join(", ");
}
