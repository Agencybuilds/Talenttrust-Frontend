# WalletProvider & WalletContext

TalentTrust has a single Freighter wallet context: **`WalletProvider` (`src/components/wallet/WalletProvider.tsx`)**. It is mounted in `src/app/layout.tsx`, manages connection state, network verification against `expectedPassphrase()`, auto-reconnect (`tt.wallet.autoconnect`), and powers `WalletButton`, `NetworkGuard` and the on-chain escrow actions (`src/components/onchain/OnChainEscrowActions.tsx` calls `useWallet()`).

The former route-scoped `the on-chain route WalletContext` was merged into this provider.

---

## 1. Global `WalletProvider` (`src/components/wallet/WalletProvider.tsx`)

### File Locations

- Provider & hooks: `src/components/wallet/WalletProvider.tsx`
- UI components: `src/components/wallet/WalletButton.tsx`, `src/components/wallet/NetworkGuard.tsx`
- Freighter helpers: `src/lib/stellar/freighterWallet.ts`, `src/lib/stellar/network.ts`
- Tests: `src/components/wallet/WalletProvider.test.tsx`, `src/components/wallet/WalletButton.test.tsx`, `src/components/wallet/NetworkGuard.test.tsx`

### State Machine (`WalletState`)

```ts
type WalletState =
  | { type: 'unavailable' }
  | { type: 'disconnected' }
  | { type: 'connecting' }
  | { type: 'connected'; address: string; passphrase: string }
  | { type: 'wrong-network'; address: string; passphrase: string }
  | { type: 'error'; message: string };
```

### Hooks

- `useWallet()` — Returns `{ state, connect, disconnect, refresh }`. Throws if called outside `<WalletProvider>`.
- `useOptionalWallet()` — Returns `{ state, connect, disconnect, refresh }` or `null` when outside `<WalletProvider>`.
