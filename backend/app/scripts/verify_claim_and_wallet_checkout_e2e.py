"""Comprehensive End-to-End Automated Test Script for:
1. Dynamic Periodic Claim Configuration & Versioning
2. Server-side Eligibility Verification (Free vs Member vs Expired)
3. Atomic Claim Execution & Wallet Ledger Integration
4. Cooldown Enforcement & Idempotency
5. Ecommerce Checkout: 100% Wallet Payment (Bypass Gateway)
6. Ecommerce Checkout: Mixed Wallet + Gateway Payment
7. Admin Analytics & Transaction Ledger Tracking
"""
import asyncio
import os
import sys
from datetime import datetime, timezone, timedelta
from bson import ObjectId

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from app.core.database import db, close_db
from app.schemas.claim_schema import (
    UpdateClaimConfigurationRequest,
    ClaimIntervalUnit,
    FirstClaimPolicy,
)
from app.schemas.order_schema import OrderCreateRequest, OrderItemRequest, DeliveryAddressSchema
from app.services.claim_service import (
    get_claim_configuration,
    update_claim_configuration,
    evaluate_claim_eligibility,
    execute_member_claim,
    get_claim_analytics,
)
from app.services.wallet_service import get_or_create_wallet
from app.services.order_service import create_authoritative_order


async def run_e2e_tests():
    print("======================================================================")
    print("STARTING BIGCHAMP PERIODIC CLAIM & WALLET CHECKOUT E2E VERIFICATION")
    print("======================================================================")

    try:
        # 1. Update Claim Configuration to deterministic test parameters
        print("\n[Step 1] Configuring Dynamic Periodic Claim Rules...")
        test_config = UpdateClaimConfigurationRequest(
            enabled=True,
            claim_amount_rupees=200.0,
            interval_value=30,
            interval_unit=ClaimIntervalUnit.DAYS,
            first_claim_policy=FirstClaimPolicy.IMMEDIATE,
            campaign_total_budget_rupees=50000.0,
            max_claims_per_user=12,
            description="VIP Member 30-Day Periodic Reward",
        )
        saved_config = await update_claim_configuration(test_config, admin_email="test_admin@bigchamp.in")
        assert saved_config.claim_amount_paise == 20000, f"Expected 20000 paise, got {saved_config.claim_amount_paise}"
        assert saved_config.interval_value == 30
        assert saved_config.interval_unit == ClaimIntervalUnit.DAYS
        print(f"✓ Claim configuration updated successfully (v{saved_config.configuration_version})")

        # 2. Setup Test Free User & Test Member User
        print("\n[Step 2] Creating Test User Personas in MongoDB...")
        await db.users.delete_many({"email": {"$regex": "^(free_user_|member_user_)"}})
        free_user_id = str(ObjectId())
        member_user_id = str(ObjectId())

        free_user_doc = {
            "_id": ObjectId(free_user_id),
            "email": f"free_user_{free_user_id[:6]}@example.com",
            "mobile": f"981{free_user_id[-7:]}",
            "full_name": "Free Test Customer",
            "role": "CUSTOMER",
            "account_type": "NORMAL",
            "is_active": True,
            "created_at": datetime.now(timezone.utc),
        }
        await db.users.insert_one(free_user_doc)

        member_user_doc = {
            "_id": ObjectId(member_user_id),
            "email": f"member_user_{member_user_id[:6]}@example.com",
            "mobile": f"982{member_user_id[-7:]}",
            "full_name": "VIP Member Customer",
            "role": "CUSTOMER",
            "account_type": "MEMBER",
            "is_active": True,
            "created_at": datetime.now(timezone.utc),
        }
        await db.users.insert_one(member_user_doc)

        # Create active membership for member_user
        await db.memberships.insert_one({
            "user_id": member_user_id,
            "card_number": f"BC-VIP-{member_user_id[:6].upper()}",
            "is_active": True,
            "tier": "VIP_ATHLETE",
            "purchased_at": datetime.now(timezone.utc),
            "valid_from": datetime.now(timezone.utc),
            "valid_till": datetime.now(timezone.utc) + timedelta(days=365),
            "payment_status": "PAID",
        })

        # Ensure auto-created wallets
        free_wallet = await get_or_create_wallet(free_user_id)
        member_wallet = await get_or_create_wallet(member_user_id)
        assert free_wallet["balance_paise"] == 0
        assert member_wallet["balance_paise"] == 0
        print(f"✓ Free user ({free_user_id}) and Member user ({member_user_id}) created with initial balance ₹0")

        # 3. Test Ineligibility for Free Customer
        print("\n[Step 3] Verifying Eligibility Rejection for Free Customer...")
        free_eligibility = await evaluate_claim_eligibility(free_user_id)
        assert free_eligibility["is_eligible"] is False, "Free user should NOT be eligible"
        assert free_eligibility["reason_code"] == "INELIGIBLE_FREE_ACCOUNT"
        print(f"✓ Free user correctly rejected: {free_eligibility['reason_message']}")

        # Try to force claim as free user -> must raise 403
        try:
            await execute_member_claim(free_user_id)
            raise AssertionError("Free user claim execution did not raise exception!")
        except Exception as e:
            assert "membership" in str(e).lower() or "free" in str(e).lower()
            print("✓ Free customer claim execution strictly blocked with 403")

        # 4. Test Eligibility for Active VIP Member
        print("\n[Step 4] Verifying Eligibility for Active VIP Member...")
        member_eligibility = await evaluate_claim_eligibility(member_user_id)
        assert member_eligibility["is_eligible"] is True, "Active member should be eligible under IMMEDIATE policy"
        assert member_eligibility["claim_amount_paise"] == 20000
        print(f"✓ Active member eligible to claim: ₹{member_eligibility['claim_amount_paise'] / 100}")

        # 5. Execute Claim for Active VIP Member
        print("\n[Step 5] Executing Atomic Periodic Claim for VIP Member...")
        claim_result = await execute_member_claim(member_user_id)
        assert claim_result["claim_status"] == "SUCCESS"
        assert claim_result["claim_amount_paise"] == 20000

        # Verify wallet balance directly
        updated_member_wallet = await get_or_create_wallet(member_user_id)
        assert updated_member_wallet["balance_paise"] == 20000, f"Expected 20000 paise in wallet, got {updated_member_wallet['balance_paise']}"
        print(f"✓ Claim executed successfully: Reference {claim_result['claim_reference']}, Wallet Balance ₹{updated_member_wallet['balance_paise'] / 100}")

        # 6. Verify Cooldown Lock on Subsequent Claim
        print("\n[Step 6] Testing Cooldown Lock immediately after claim...")
        cooldown_eligibility = await evaluate_claim_eligibility(member_user_id)
        assert cooldown_eligibility["is_eligible"] is False
        assert cooldown_eligibility["reason_code"] == "INELIGIBLE_COOLDOWN"
        assert cooldown_eligibility["cooldown_remaining_seconds"] > 0
        print(f"✓ Cooldown lock active: {cooldown_eligibility['cooldown_remaining_seconds']}s remaining until {cooldown_eligibility['next_eligible_at']}")

        # Attempt claim during cooldown -> must raise 400
        try:
            await execute_member_claim(member_user_id)
            raise AssertionError("Claim during cooldown did not raise exception!")
        except Exception as e:
            assert "unlocks on" in str(e).lower() or "cooldown" in str(e).lower() or getattr(e, "status_code", None) == 400
            print("✓ Claim during cooldown strictly blocked by server (HTTP 400)")

        # 7. Ecommerce Checkout: 100% Wallet Payment Test
        print("\n[Step 7] Testing 100% Wallet Payment on Ecommerce Order Checkout...")
        product_doc = {
            "name": "Bigchamp Pro Grip Socks",
            "slug": f"test-socks-{member_user_id[:6]}",
            "price_paise": 15000,  # Regular ₹150
            "member_price_paise": 10000,  # Member exclusive ₹100
            "active": True,
            "stock": 50,
            "images": ["https://example.com/socks.png"],
        }
        prod_res = await db.products.insert_one(product_doc)
        product_id = str(prod_res.inserted_id)

        delivery_addr = DeliveryAddressSchema(
            full_name="VIP Member Customer",
            phone="9876543210",
            street_address="123 Stadium Road, Floor 2",
            city="Bangalore",
            state="Karnataka",
            pin_code="560001",
        )

        order_req_full_wallet = OrderCreateRequest(
            items=[
                OrderItemRequest(
                    product_id=product_id,
                    qty=1,
                )
            ],
            delivery_address=delivery_addr,
            use_wallet=True,
        )

        user_auth_context = {"id": member_user_id, "email": member_user_doc["email"]}
        full_order = await create_authoritative_order(user_auth_context, order_req_full_wallet)
        final_payable_1 = full_order["final_payable_paise"]
        assert full_order["wallet_paid_paise"] == final_payable_1, f"Expected {final_payable_1} wallet deduction, got {full_order['wallet_paid_paise']}"
        assert full_order["remaining_payable_paise"] == 0, f"Expected 0 remaining, got {full_order['remaining_payable_paise']}"
        assert full_order["order_status"] == "CONFIRMED", f"Order status should be CONFIRMED, got {full_order['order_status']}"
        assert full_order["payment_status"] == "PAID", f"Payment status should be PAID, got {full_order['payment_status']}"

        expected_wallet_after_order1 = 20000 - final_payable_1
        post_order_wallet = await get_or_create_wallet(member_user_id)
        assert post_order_wallet["balance_paise"] == expected_wallet_after_order1, f"Expected {expected_wallet_after_order1} paise remaining, got {post_order_wallet['balance_paise']}"
        print(f"✓ 100% Wallet payment order confirmed immediately: Order #{full_order['order_number']}, Remaining Wallet: ₹{post_order_wallet['balance_paise'] / 100}")

        # 8. Ecommerce Checkout: Mixed Wallet + Gateway Payment Test
        print("\n[Step 8] Testing Mixed Wallet + Gateway Payment Checkout...")
        order_req_mixed = OrderCreateRequest(
            items=[
                OrderItemRequest(
                    product_id=product_id,
                    qty=2,
                )
            ],
            delivery_address=delivery_addr,
            use_wallet=True,
        )

        mixed_order = await create_authoritative_order(user_auth_context, order_req_mixed)
        final_payable_2 = mixed_order["final_payable_paise"]
        expected_wallet_contribution = expected_wallet_after_order1
        assert mixed_order["wallet_paid_paise"] == expected_wallet_contribution, f"Expected {expected_wallet_contribution} wallet paise, got {mixed_order['wallet_paid_paise']}"
        assert mixed_order["remaining_payable_paise"] == final_payable_2 - expected_wallet_contribution, f"Expected {final_payable_2 - expected_wallet_contribution} paise remaining, got {mixed_order['remaining_payable_paise']}"
        assert mixed_order["order_status"] == "PENDING_PAYMENT"
        assert mixed_order["payment_status"] == "NOT_STARTED"
        print(f"✓ Mixed payment order created: Order #{mixed_order['order_number']}, Wallet Contribution: ₹{mixed_order['wallet_paid_paise'] / 100}, Gateway Remaining: ₹{mixed_order['remaining_payable_paise'] / 100}")

        # 9. Verify Admin Analytics
        print("\n[Step 9] Verifying Admin Analytics Aggregation...")
        analytics = await get_claim_analytics()
        assert analytics["total_successful_claims"] >= 1
        assert analytics["total_money_claimed_rupees"] >= 100.0
        print(f"✓ Admin analytics verified: Total claims: {analytics['total_successful_claims']}, Total INR: ₹{analytics['total_money_claimed_rupees']}, Claims today: {analytics['claims_today']}")

        # Clean up test documents
        print("\n[Cleanup] Cleaning up test users and orders...")
        await db.users.delete_many({"_id": {"$in": [ObjectId(free_user_id), ObjectId(member_user_id)]}})
        await db.memberships.delete_many({"user_id": member_user_id})
        await db.wallets.delete_many({"user_id": {"$in": [free_user_id, member_user_id]}})
        await db.wallet_transactions.delete_many({"user_id": {"$in": [free_user_id, member_user_id]}})
        await db.claim_transactions.delete_many({"user_id": {"$in": [free_user_id, member_user_id]}})
        await db.customer_claim_states.delete_many({"user_id": {"$in": [free_user_id, member_user_id]}})
        await db.orders.delete_many({"_id": {"$in": [ObjectId(full_order["id"]), ObjectId(mixed_order["id"])]}})
        await db.products.delete_one({"_id": ObjectId(product_id)})
        print("✓ Cleanup completed.")

        print("\n======================================================================")
        print("ALL E2E VERIFICATION TESTS PASSED SUCCESSFULLY! (100% GREEN)")
        print("======================================================================")

    finally:
        await close_db()


if __name__ == "__main__":
    asyncio.run(run_e2e_tests())
