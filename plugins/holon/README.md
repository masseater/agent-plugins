# holon

Remembers the request a session took from your [`@r_masseater/holon`](../../libs/holon/README.md) server, and stops a `git push` once another member may hold that request. It works in Claude Code and Antigravity.

```sh
/plugin marketplace add masseater/agent-plugins
/plugin install holon@masseater
```

Node.js 26 or later is required. The plugin has no settings: connect the server's tools to the agent, and the hook reads their answers.

## When a push is stopped

| The session                                                            | A push                                                     |
| ---------------------------------------------------------------------- | ---------------------------------------------------------- |
| holds no request                                                       | goes through                                               |
| took or reported its request within ten minutes                        | goes through                                               |
| has not reported its request for longer                                | is stopped, and the agent is told to report it first       |
| was refused, because the request was handed over, canceled or finished | is stopped until the next prompt or until it takes another |
| could not reach the server when it reported                            | goes through                                               |

In Antigravity the hook learns a request from its first report, not when it is taken.
