import './assets/main.css'

import { createApp } from 'vue'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import { WagmiPlugin, createConfig, http } from '@wagmi/vue'
import { bsc, bscTestnet } from '@wagmi/vue/chains'
import { injected, walletConnect } from '@wagmi/vue/connectors'
import { defineChain } from 'viem'
import App from './App.vue'

const ENI_MAIN_RPC_URL = import.meta.env.VITE_ENI_MAIN_RPC_URL || 'https://rpc2.eniac.network'
const ENI_TEST_RPC_URL = import.meta.env.VITE_ENI_TEST_RPC_URL || 'https://rpc-testnet.enifi.network'
const BSC_MAIN_RPC_URL = import.meta.env.VITE_BSC_MAIN_RPC_URL || 'https://binance.llamarpc.com'
const BSC_TEST_RPC_URL = import.meta.env.VITE_BSC_TEST_RPC_URL || 'https://bsc-testnet-rpc.publicnode.com'
const WALLETCONNECT_PROJECT_ID = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || ''

const eniMain = defineChain({
  id: 173,
  name: 'ENI Mainnet',
  nativeCurrency: { name: 'ENI', symbol: 'ENI', decimals: 18 },
  rpcUrls: { default: { http: [ENI_MAIN_RPC_URL] } },
  blockExplorers: {
    default: { name: 'ENI Explorer', url: 'https://scan.enifi.network' },
  },
})

const eniTest = defineChain({
  id: 6912115,
  name: 'ENI Testnet',
  nativeCurrency: { name: 'ENI', symbol: 'ENI', decimals: 18 },
  rpcUrls: { default: { http: [ENI_TEST_RPC_URL] } },
  blockExplorers: {
    default: { name: 'ENI Test Explorer', url: 'https://scan-testnet.enifi.network' },
  },
})

const connectors = [injected()]
if (WALLETCONNECT_PROJECT_ID) {
  connectors.push(
    walletConnect({
      projectId: WALLETCONNECT_PROJECT_ID,
      metadata: {
        name: 'TEA WAGMI Demo',
        description: 'DeBox wallet connect/sign/contract demo',
        url: 'https://example.com',
        icons: ['https://avatars.githubusercontent.com/u/37784886'],
      },
      showQrModal: true,
    }),
  )
}

const wagmiConfig = createConfig({
  chains: [eniTest, eniMain, bscTestnet, bsc],
  transports: {
    [eniTest.id]: http(ENI_TEST_RPC_URL),
    [eniMain.id]: http(ENI_MAIN_RPC_URL),
    [bscTestnet.id]: http(BSC_TEST_RPC_URL),
    [bsc.id]: http(BSC_MAIN_RPC_URL),
  },
  connectors,
})

const queryClient = new QueryClient()

const app = createApp(App)
app.use(VueQueryPlugin, { queryClient })
app.use(WagmiPlugin, { config: wagmiConfig })
app.mount('#app')
