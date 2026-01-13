const connectBtn = document.getElementById("connectBtn");
const statusEl = document.getElementById("status");
const addressEl = document.getElementById("address");
const networkEl = document.getElementById("network");
const balanceEl = document.getElementById("balance");
const identityEl = document.getElementById("identity");

// Avalanche Fuji Testnet chainId (hex)
const AVALANCHE_FUJI_CHAIN_ID = "0xa869";

// Shorten wallet address
function shortenAddress(address) {
  return address.slice(0, 6) + "..." + address.slice(-4);
}

// Format AVAX balance
function formatAvaxBalance(balanceWei) {
  const balance = parseInt(balanceWei, 16);
  return (balance / 1e18).toFixed(4);
}

async function connectWallet() {
  if (typeof window.ethereum === "undefined") {
    alert("Core Wallet tidak terdeteksi. Silakan install Core Wallet.");
    return;
  }

  try {
    statusEl.textContent = "Connecting...";

    // Request wallet accounts
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    const address = accounts[0];

    // Display wallet address
    addressEl.textContent = shortenAddress(address);

    // WAJIB: Nama Lengkap & NIM
    identityEl.textContent = "Eko Febri Prayoga – 251011400306";

    // Get chainId
    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });

    if (chainId === AVALANCHE_FUJI_CHAIN_ID) {
      networkEl.textContent = "Avalanche Fuji Testnet";
      statusEl.textContent = "Connected ✅";
      statusEl.style.color = "#4cd137";

      // Get AVAX balance
      const balanceWei = await window.ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      });

      balanceEl.textContent = formatAvaxBalance(balanceWei);

      // Disable button after connect
      connectBtn.disabled = true;
      connectBtn.textContent = "Wallet Connected";
      connectBtn.style.cursor = "not-allowed";
      connectBtn.style.opacity = "0.7";
    } else {
      networkEl.textContent = "Wrong Network ❌";
      statusEl.textContent = "Please switch to Avalanche Fuji";
      statusEl.style.color = "#fbc531";
      balanceEl.textContent = "-";
    }
  } catch (error) {
    console.error(error);
    statusEl.textContent = "Connection Failed ❌";
    statusEl.style.color = "#ff6b6b";

    if (error.code === 4001) {
      statusEl.textContent = "User rejected connection ❌";
    }
  }
}

connectBtn.addEventListener("click", connectWallet);

// Listen account change (TANPA reload loop)
if (window.ethereum) {
  window.ethereum.on("accountsChanged", (accounts) => {
    if (accounts.length === 0) {
      statusEl.textContent = "Wallet Disconnected ❌";
      addressEl.textContent = "-";
      identityEl.textContent = "-";
      balanceEl.textContent = "-";
      networkEl.textContent = "-";
      connectBtn.disabled = false;
      connectBtn.textContent = "Connect Wallet";
    } else {
      addressEl.textContent = shortenAddress(accounts[0]);
      identityEl.textContent = "Eko Febri Prayoga – 251011400306";
    }
  });

  // Listen network change (NO reload)
  window.ethereum.on("chainChanged", (chainId) => {
    if (chainId !== AVALANCHE_FUJI_CHAIN_ID) {
      networkEl.textContent = "Wrong Network ❌";
      statusEl.textContent = "Please switch to Avalanche Fuji";
      statusEl.style.color = "#fbc531";
      balanceEl.textContent = "-";
      connectBtn.disabled = false;
      connectBtn.textContent = "Connect Wallet";
    } else {
      networkEl.textContent = "Avalanche Fuji Testnet";
      statusEl.textContent = "Connected ✅";
      statusEl.style.color = "#4cd137";
    }
  });
}
