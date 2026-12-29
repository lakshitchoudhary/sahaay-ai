"""Run the same Solidity contract on an isolated, replayable Py-EVM chain."""

from eth_abi import encode
from eth_account import Account
from eth_tester import EthereumTester, PyEVMBackend
from eth_utils import keccak
from fastapi import HTTPException
from pathlib import Path


class Ledger:
    def __init__(self, journal):
        self.journal = journal
        self.vm = EthereumTester(backend=PyEVMBackend())
        self.sender = self.vm.get_accounts()[0]
        code = bytes.fromhex(Path("contract.hex").read_text().strip())
        deploy = self.send(code + encode(["uint256"], [500000]))
        self.address = deploy["contract_address"]
        for action, key, value in journal:
            self.write(action, key, value)

    def transaction(self, data):
        return {
            "from": self.sender,
            "gas": 2000000,
            "data": "0x" + data.hex(),
            **({"to": self.address} if hasattr(self, "address") else {}),
        }

    def send(self, data):
        tx = self.vm.send_transaction(self.transaction(data))
        result = self.vm.get_transaction_receipt(tx)
        if not result["status"]:
            raise HTTPException(400, "Budget exceeded or invalid ledger transition")
        return result

    def read(self, signature, key=None):
        data = keccak(text=signature)[:4]
        if key:
            data += keccak(text=key)
        return self.vm.call(self.transaction(data))

    def write(self, action, key, value):
        selector = (
            "reserve(bytes32,uint256)"
            if action == "reserve"
            else "settle(bytes32,bytes32)"
        )
        payload = (
            int(value).to_bytes(32, "big")
            if action == "reserve"
            else bytes.fromhex(value)
        )
        return self.send(keccak(text=selector)[:4] + keccak(text=key) + payload)[
            "transaction_hash"
        ]

    def execute(self, action, key="", amount=0, receipt="", **fields):
        if action == "wallet":
            return {"address": Account.create().address}
        if action == "balance":
            return {
                "contract": self.address,
                "budget": int(self.read("available()"), 16),
            }
        reserved = int(self.read("amounts(bytes32)", key), 16)
        if action == "reserve":
            if not fields["destination"].endswith("@demo") or reserved:
                raise HTTPException(400, "Invalid simulated transfer")
            tx = self.write(action, key, amount)
            self.journal.append([action, key, amount])
            return {"tx": tx, "payment": {"ref": "SIM-" + key[:12].upper()}}
        if action in ("failure", "retry"):
            if amount != reserved:
                raise HTTPException(400, "Missing reservation")
            return {}
        digest = keccak(text=receipt).hex()
        if action == "pay":
            if amount != reserved:
                raise HTTPException(400, "Incorrect amount")
            tx = self.write(action, key, digest)
            self.journal.append([action, key, digest])
            return {"proof": "0x" + digest, "tx": tx}
        if action != "verify":
            raise ValueError("Unknown operation")
        proof = self.read("receipts(bytes32)", key)
        return {
            "amount": reserved,
            "proof": proof,
            "valid": reserved == amount and proof == "0x" + digest,
        }
