
import Web3 from "web3";

let web3;

if (typeof window !== "undefined" && window.ethereum) {
  // MetaMask được cài và có thể dùng
  web3 = new Web3(window.ethereum);
  window.ethereum.request({ method: "eth_requestAccounts" });
} else {
  console.warn("MetaMask chưa được cài. Không thể khởi tạo Web3.");
  web3 = null;
}

export default web3;
