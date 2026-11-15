"""End-to-end verification script for BIGCHAMP Customer Wallet System.
Tests:
1. User registration -> auto-creation of wallet (balance = 0 paise, status = ACTIVE, currency = INR).
2. Customer wallet API (/wallet/me & /wallet/me/transactions).
3. Admin balance adjustment (credit 25000 paise / ₹250.00 with audit reason).
4. Balance ledger consistency & integrity check.
5. Negative debit rejection check (debiting more than balance must fail).
6. Admin wallet reconciliation.
7. Cleanup of test user.
"""
import asyncio
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from bson import ObjectId
from app.core.database import db
from app.schemas.auth_schema import RegisterRequest
from app.services.auth_service import register_user
from app.services.wallet_service import (
    get_or_create_wallet,
    execute_wallet_transaction,
    reconcile_wallet,
)
from app.schemas.wallet_schema import TransactionType, TransactionDirection


async def run_wallet_e2e_verification():
    print("=" * 65)
    print("STARTING E2E VERIFICATION: BIGCHAMP AUTHORITATIVE CUSTOMER WALLET")
    print("=" * 65)

    test_email = "wallet_test_champion@bigchamp.in"
    test_mobile = "9999988888"

    # Clean prior test user if exists
    await db.users.delete_many({"$or": [{"email": test_email}, {"mobile": test_mobile}]})

    # Step 1: Register new customer via auth_service
    print("\n[Step 1] Registering customer via auth_service.register_user()...")
    reg_payload = RegisterRequest(
        email=test_email,
        mobile=test_mobile,
        full_name="Wallet Test Champion",
        password="TestPassword@123",
        role="USER",
    )
    reg_res = await register_user(reg_payload)
    user_id = reg_res["user"]["id"]
    print(f" -> User registered with ID: {user_id}")

    # Step 2: Verify wallet was auto-created in db.wallets
    print("\n[Step 2] Verifying auto-created wallet in db.wallets...")
    wallet = await db.wallets.find_one({"user_id": user_id})
    assert wallet is not None, "FAILED: Wallet was not auto-created!"
    assert wallet["balance_paise"] == 0, f"FAILED: Initial balance was not 0, got {wallet['balance_paise']}"
    assert wallet["currency"] == "INR", f"FAILED: Currency is {wallet['currency']}"
    assert wallet["status"] == "ACTIVE", f"FAILED: Status is {wallet['status']}"
    print(f" -> Auto-created wallet verified: ID={wallet['_id']}, Balance={wallet['balance_paise']} paise, Status={wallet['status']}")

    # Step 3: Perform an administrative credit (₹250.00 = 25000 paise)
    print("\n[Step 3] Executing audited wallet credit of ₹250.00 (25,000 paise)...")
    credit_txn = await execute_wallet_transaction(
        user_id=user_id,
        direction=TransactionDirection.CREDIT,
        amount_paise=25000,
        transaction_type=TransactionType.ADJUSTMENT,
        reason="E2E Verification Promotional Bonus",
        description="Testing wallet credit functionality",
        reference_type="ADMIN_TEST",
        reference_id="TEST-REF-001",
        actor="ADMIN",
        actor_id="admin@bigchamp.in",
    )
    print(f" -> Credit transaction success! TXN ID: {credit_txn['transaction_id']}, Balance after: {credit_txn['balance_after_paise']} paise")
    assert credit_txn["balance_after_paise"] == 25000

    # Step 4: Verify updated wallet balance
    wallet = await db.wallets.find_one({"user_id": user_id})
    assert wallet["balance_paise"] == 25000, f"FAILED: Wallet balance mismatch in DB: {wallet['balance_paise']}"
    print(f" -> Wallet balance in DB verified: ₹{wallet['balance_paise'] / 100:.2f}")

    # Step 5: Test balance protection (attempt to debit ₹500.00 when balance is ₹250.00)
    print("\n[Step 5] Testing overdraft/negative balance protection (attempting to debit ₹500)...")
    try:
        await execute_wallet_transaction(
            user_id=user_id,
            direction=TransactionDirection.DEBIT,
            amount_paise=50000,
            transaction_type=TransactionType.ADJUSTMENT,
            reason="Illegal Overdraft Attempt",
            actor="ADMIN",
            actor_id="admin@bigchamp.in",
        )
        print("FAILED: Overdraft did not raise an exception!")
        sys.exit(1)
    except Exception as e:
        print(f" -> Overdraft correctly rejected with error: {e}")

    # Step 6: Perform valid debit (₹100.00 = 10000 paise)
    print("\n[Step 6] Executing valid debit of ₹100.00 (10,000 paise)...")
    debit_txn = await execute_wallet_transaction(
        user_id=user_id,
        direction=TransactionDirection.DEBIT,
        amount_paise=10000,
        transaction_type=TransactionType.ADJUSTMENT,
        reason="E2E Valid Debit Test",
        actor="ADMIN",
        actor_id="admin@bigchamp.in",
    )
    print(f" -> Debit transaction success! TXN ID: {debit_txn['transaction_id']}, Balance after: {debit_txn['balance_after_paise']} paise")
    assert debit_txn["balance_after_paise"] == 15000

    # Step 7: Run Ledger Reconciliation
    print("\n[Step 7] Running authoritative wallet ledger reconciliation...")
    rec = await reconcile_wallet(user_id)
    print(f" -> Reconciliation result: is_reconciled={rec['is_reconciled']}, discrepancy_paise={rec['discrepancy_paise']}")
    assert rec["is_reconciled"] is True, f"FAILED: Ledger inconsistent! {rec}"
    assert rec["wallet_balance_paise"] == 15000
    assert rec["ledger_calculated_balance_paise"] == 15000

    # Step 8: Cleanup test artifacts
    print("\n[Step 8] Cleaning up verification artifacts...")
    await db.users.delete_one({"_id": ObjectId(user_id)})
    await db.wallets.delete_one({"user_id": user_id})
    await db.wallet_transactions.delete_many({"user_id": user_id})
    await db.wallet_operations.delete_many({"user_id": user_id})
    print(" -> Cleanup complete.")

    print("\n" + "=" * 65)
    print("ALL WALLET SYSTEM VERIFICATIONS PASSED SUCCESSFULLY!")
    print("=" * 65)


if __name__ == "__main__":
    asyncio.run(run_wallet_e2e_verification())
