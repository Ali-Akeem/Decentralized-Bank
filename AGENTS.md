# AGENTS.md

Instructions for AI coding agents working in this project.

AI tools must not add AI attribution to commits or pull requests, including AI
`Co-Authored-By` trailers or generated-by signatures. Preserve genuine human
attribution.

## What this is

Dbank is a decentralized bank built as a final-year university project and
maintained as a learning project. Ethereum smart contracts provide deposits that
earn interest, collateralized borrowing from the bank, and peer-to-peer lending
with loan proposals, lender offers, repayment, and flagging of defaulted
borrowers. A Next.js client talks to the contracts through MetaMask.

It runs against a local development chain with test ETH only.

- `contracts/` - Solidity contracts (`Dbank.sol`, `Lending.sol`)
- `migrations/` - deploy scripts
- `test/` - contract tests
- `build/contracts/` - compiled artifacts, committed and imported by the client
- `client/dbank/` - Next.js 13 pages-router app (Chakra UI, react-query v3, web3.js v1)

## Proportional engineering

Build for established requirements, not hypothetical scale, threats, or future
flexibility. Reuse existing code, the standard library, native platform features,
and installed dependencies before adding machinery.

- Unknown scale or extensibility defaults to the smaller reversible design. Do
  not infer enterprise, multi-tenant, hostile-user, or compliance requirements.
- Derive trust and data-integrity boundaries from actual reachability: untrusted
  input, auth/session/ownership, shared persisted data, destructive operations,
  payments, secrets, and sensitive data.
- Ask only when an unknown materially changes behavior, architecture, persisted
  data, interoperability, a real security boundary, or cost. Otherwise choose the
  simplest repository-native implementation.
- Add an abstraction, dependency, service, configuration surface, compatibility
  layer, or security mechanism only for a current requirement.
- Simplicity never removes real trust-boundary validation, data-loss prevention,
  accessibility, explicit security requirements, configured tests, or project rules.
- Stack-specific template standards apply only when the project uses that stack.

## Commands

The root and `client/dbank/` are separate npm projects (npm, `package-lock.json`).

Contracts (repository root):

- Install: `npm install`
- Local chain: `npx hardhat node` on `127.0.0.1:8545`, chain id `31337` (point
  MetaMask at that network)
- Compile: `npx hardhat compile`
- Deploy to the local chain: `npx hardhat run scripts/deploy.js --network localhost`
  (regenerates `build/contracts/Dbank.json` and `Lending.json`, which the client
  imports)

Client (run from `client/dbank/`):

- Install: `npm install`
- Dev server: `npm run dev` (http://localhost:3000)
- Build: `npm run build`
- Production server: `npm run start`
- Lint: `npm run lint`

There is no `Test` command yet. The contract tests in `test/` still target
Truffle and do not run under Hardhat, and the root `npm test` script is a
placeholder that exits with an error. Porting the suite to Hardhat is the next
build-plan item, after which it gets a real test command here.

## Testing

Testing is opt-in and not yet a gate: no `Test` command is declared above. Once
one is, any change to contract logic (balances, interest, collateral, state
transitions, access control, ETH flows) must ship a passing test in the same
change. React components and MetaMask flows are verified in the running app.

## Conventions

- Solidity 0.8.15; one contract per file; `require(cond, "Error, ...")` guards;
  amounts in wei on-chain; update state before sending ETH; every function that
  moves funds or changes a loan checks who `msg.sender` is
- Client is plain JavaScript with functional components and hooks
- `components/Layout.js` owns the MetaMask connection and contract instances and
  shares them through `AccountContext`; components use `useContext`, not new
  `Web3` instances
- Contract reads poll with react-query `useQuery`; writes use
  `contract.methods.x().send({ from: account })`
- Styling is Chakra UI style props; brand navy `#211972`, accent `#E8963F`
- User-facing errors show as Chakra toasts, not only `console.log`
- No commented-out code, no unused imports, comment the why rather than the what
- No em dashes in docs, comments, or commit messages
