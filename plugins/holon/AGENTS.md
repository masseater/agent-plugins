# holon

This plugin watches the tools of a server of `libs/holon` in Claude Code and Antigravity.

- The hook reads only what the session itself saw: the calls of `take_request` and `report_request`, and the result of a portal's code tool. It never calls the server, because the hook has no key for it.
- It keeps its own small schemas, so that the plugin does not install the package. Change them, and the sentence of a refused report that it looks for, together with the package's contract.
- A push is stopped only for a reason that the session can act on. An error of the hook, a session without a request and a server that does not answer never stop one.
- Antigravity hands hooks no results, so there a request is known from its first report on.
