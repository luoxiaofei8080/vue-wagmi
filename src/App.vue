<script setup>
import { ref, computed } from 'vue'
import {
  useAccount,
  useConnect,
  useDisconnect,
  useSignMessage,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from '@wagmi/vue'

// 改成你的 TeaUser 或 TeaNode 代理地址
const contractAddress = ref(
  import.meta.env.VITE_DEFAULT_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
)

// Demo ABI：owner/version/transferOwnership
const demoAbi = [
  {
    type: 'function',
    name: 'owner',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'address' }],
  },
  {
    type: 'function',
    name: 'version',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'transferOwnership',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'newOwner', type: 'address' }],
    outputs: [],
  },
]

const { address, chain, isConnected } = useAccount()
const { connect, connectors, isPending: isConnecting, error: connectError } = useConnect()
const { disconnect } = useDisconnect()

const signText = ref('Sign from DeBox wallet via wagmi')
const { signMessage, data: signature, isPending: isSigning, error: signError } = useSignMessage()

const ownerRead = useReadContract(
  computed(() => ({
    address: contractAddress.value,
    abi: demoAbi,
    functionName: 'owner',
    query: { enabled: /^0x[a-fA-F0-9]{40}$/.test(contractAddress.value) },
  })),
)

const versionRead = useReadContract(
  computed(() => ({
    address: contractAddress.value,
    abi: demoAbi,
    functionName: 'version',
    query: { enabled: /^0x[a-fA-F0-9]{40}$/.test(contractAddress.value) },
  })),
)

const newOwner = ref('')
const { writeContract, data: writeHash, isPending: isWriting, error: writeError } = useWriteContract()
const txWait = useWaitForTransactionReceipt(
  computed(() => ({
    hash: writeHash.value,
    query: { enabled: Boolean(writeHash.value) },
  })),
)

const ownerDisplay = computed(() => ownerRead.data.value || '-')
const versionDisplay = computed(() => {
  const value = versionRead.data.value
  return value != null ? value.toString() : '-'
})
const ownerReadError = computed(() => ownerRead.error.value?.message || '')
const versionReadError = computed(() => versionRead.error.value?.message || '')
const txConfirming = computed(() => txWait.isLoading.value)
const txSuccess = computed(() => txWait.isSuccess.value)
const txError = computed(() => txWait.error.value?.message || '')

function onSign() {
  signMessage({ message: signText.value })
}

function onTransferOwnership() {
  writeContract({
    address: contractAddress.value,
    abi: demoAbi,
    functionName: 'transferOwnership',
    args: [newOwner.value],
  })
}
</script>

<template>
  <main class="page">
    <h2>DeBox + wagmi Demo</h2>

    <section class="card">
      <h3>1. 连接钱包</h3>
      <p>状态: {{ isConnected ? '已连接' : '未连接' }}</p>
      <p>地址: {{ address || '-' }}</p>
      <p>网络: {{ chain?.name || '-' }} ({{ chain?.id || '-' }})</p>
      <div class="row">
        <button
          v-for="c in connectors"
          :key="c.id"
          :disabled="isConnecting"
          @click="connect({ connector: c })"
        >
          连接 {{ c.name }}
        </button>
        <button @click="disconnect" :disabled="!isConnected">断开</button>
      </div>
      <p v-if="connectError" class="err">{{ connectError.message }}</p>
    </section>

    <section class="card">
      <h3>2. 签名</h3>
      <input v-model="signText" placeholder="输入要签名的内容" />
      <button :disabled="!isConnected || isSigning" @click="onSign">签名</button>
      <p>签名结果: {{ signature || '-' }}</p>
      <p v-if="signError" class="err">{{ signError.message }}</p>
    </section>

    <section class="card">
      <h3>3. 调用合约</h3>
      <input v-model="contractAddress" placeholder="合约地址(TeaUser/TeaNode 代理地址)" />
      <p>owner(): {{ ownerDisplay }}</p>
      <p>version(): {{ versionDisplay }}</p>
      <p v-if="ownerReadError" class="err">{{ ownerReadError }}</p>
      <p v-if="versionReadError" class="err">{{ versionReadError }}</p>
    </section>

    <section class="card">
      <h3>4. 写合约交易</h3>
      <input v-model="newOwner" placeholder="newOwner 地址" />
      <button :disabled="!isConnected || isWriting" @click="onTransferOwnership">
        transferOwnership
      </button>
      <p>txHash: {{ writeHash || '-' }}</p>
      <p>确认中: {{ txConfirming ? '是' : '否' }}</p>
      <p>已确认: {{ txSuccess ? '是' : '否' }}</p>
      <p v-if="writeError" class="err">{{ writeError.message }}</p>
      <p v-if="txError" class="err">{{ txError }}</p>
    </section>
  </main>
</template>

<style scoped>
.page {
  max-width: 860px;
  margin: 32px auto;
  padding: 0 16px;
}

.card {
  border: 1px solid #d9d9d9;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 14px;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

input {
  width: 100%;
  max-width: 560px;
  margin-right: 8px;
  margin-bottom: 8px;
  padding: 8px;
}

button {
  margin-right: 8px;
  margin-bottom: 8px;
  padding: 6px 12px;
}

.err {
  color: #b42318;
  word-break: break-all;
}
</style>
