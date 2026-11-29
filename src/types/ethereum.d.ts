
import type { Eip1193Provider } from "ethers";

interface MetaMaskProvider extends Eip1193Provider {
  isMetaMask?: boolean;

  // Listen for wallet account changes
  on(
    event: "accountsChanged",
    listener: (accounts: string[]) => void,
  ): void;

  // Listen for blockchain network changes
  on(
    event: "chainChanged",
    listener: (chainId: string) => void,
  ): void;

  // Remove account change listener
  removeListener(
    event: "accountsChanged",
    listener: (accounts: string[]) => void,
  ): void;

  // Remove network change listener
  removeListener(
    event: "chainChanged",
    listener: (chainId: string) => void,
  ): void;
}

declare global {
  interface Window {
    ethereum?: MetaMaskProvider;
  }
}

export {};
