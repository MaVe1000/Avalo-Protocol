const HORIZON_TESTNET = 'https://horizon-testnet.stellar.org'
const FRIENDBOT_URL = 'https://friendbot.stellar.org'

// Lazy-load the Stellar SDK only when needed (keeps initial bundle small)
async function getStellarSdk() {
  const sdk = await import('@stellar/stellar-sdk')
  return sdk
}

export function truncateAddress(address: string, start = 6, end = 4): string {
  if (address.length <= start + end) return address
  return `${address.slice(0, start)}...${address.slice(-end)}`
}

export async function generateKeypair() {
  const sdk = await getStellarSdk()
  const pair = sdk.Keypair.random()
  return {
    publicKey: pair.publicKey(),
    secretKey: pair.secret(),
  }
}

export async function fundAccountWithFriendbot(publicKey: string): Promise<boolean> {
  try {
    const response = await fetch(`${FRIENDBOT_URL}?addr=${encodeURIComponent(publicKey)}`)
    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Stellar] Friendbot error:', errorText)
      return false
    }
    return true
  } catch (error) {
    console.error('[Stellar] Fund error:', error)
    return false
  }
}

export async function getAccountBalance(publicKey: string): Promise<{ xlm: string; usd: string } | null> {
  try {
    const response = await fetch(`${HORIZON_TESTNET}/accounts/${publicKey}`)
    if (!response.ok) return null
    const data = await response.json()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nativeBalance = data.balances?.find((b: any) => b.asset_type === 'native')
    const xlm = nativeBalance ? nativeBalance.balance : '0'
    const usd = (parseFloat(xlm) * 0.10).toFixed(2)
    return { xlm, usd }
  } catch (error) {
    console.error('[Stellar] Load account error:', error)
    return null
  }
}

export async function sendPayment(
  senderSecret: string,
  destinationPublicKey: string,
  amount: string,
  memo?: string
): Promise<{ success: boolean; hash?: string; error?: string }> {
  try {
    const sdk = await getStellarSdk()
    const sourceKeypair = sdk.Keypair.fromSecret(senderSecret)
    const server = new sdk.Horizon.Server(HORIZON_TESTNET)
    const sourceAccount = await server.loadAccount(sourceKeypair.publicKey())

    const transactionBuilder = new sdk.TransactionBuilder(sourceAccount, {
      fee: sdk.BASE_FEE,
      networkPassphrase: sdk.Networks.TESTNET,
    })

    transactionBuilder.addOperation(
      sdk.Operation.payment({
        destination: destinationPublicKey,
        asset: sdk.Asset.native(),
        amount: amount,
      })
    )

    if (memo) {
      transactionBuilder.addMemo(sdk.Memo.text(memo.substring(0, 28)))
    }

    transactionBuilder.setTimeout(30)

    const transaction = transactionBuilder.build()
    transaction.sign(sourceKeypair)

    const result = await server.submitTransaction(transaction)
    return { success: true, hash: result.hash }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error desconocido'
    console.error('[Stellar] Payment error:', message)
    return { success: false, error: message }
  }
}

export async function getPaymentOperations(publicKey: string, limit = 10) {
  try {
    const response = await fetch(
      `${HORIZON_TESTNET}/accounts/${publicKey}/payments?order=desc&limit=${limit}`
    )
    if (!response.ok) return []
    const data = await response.json()

    return (data._embedded?.records || [])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((op: any) => op.type === 'payment' || op.type === 'create_account')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((op: any) => ({
        id: op.id,
        type: op.type,
        from: op.from || op.funder || op.source_account || '',
        to: op.to || op.account || '',
        amount: op.amount || op.starting_balance || '0',
        asset: op.asset_type === 'native' ? 'XLM' : (op.asset_code || 'Unknown'),
        createdAt: op.created_at,
        transactionHash: op.transaction_hash,
      }))
  } catch (error) {
    console.error('[Stellar] Payments error:', error)
    return []
  }
}
