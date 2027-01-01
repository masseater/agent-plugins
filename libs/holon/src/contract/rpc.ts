/** @hime5 holon.contract.rpc.rpc-request */
export type RpcRequest = Readonly<{ as: string; text: string; key: string }>;

/** @hime5 holon.contract.rpc.rpc-answer */
export type RpcAnswer = Readonly<{ id: number; role: string }>;

/**
 * @hime5 holon.contract.rpc.requests-rpc
 * @stability experimental
 */
export interface RequestsRpc {
  readonly __WORKER_ENTRYPOINT_BRAND: never;
  readonly send: (request: RpcRequest) => Promise<RpcAnswer>;
  readonly hasUnread: (member: string) => Promise<boolean>;
}
