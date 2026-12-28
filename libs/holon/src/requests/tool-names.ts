/** @hime5 holon.requests.tool-names.tools-of-kind */
export const TOOLS_OF_KIND = {
  director: [
    "list_roles",
    "send_request",
    "add_to_request",
    "cancel_request",
    "hand_over_request",
    "read_replies",
  ],
  worker: ["read_requests", "take_request", "report_request"],
} as const;
