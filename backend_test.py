#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
import time

class WillPayAPITester:
    def __init__(self, base_url="https://willpay-platform.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f", Response: {response.text[:100]}"

            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {}
            return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_auth_flow(self):
        """Test authentication endpoints"""
        print("\n🔐 Testing Authentication Flow...")
        
        # Generate unique test user
        timestamp = int(time.time())
        test_email = f"test_user_{timestamp}@willpay.test"
        test_password = "TestPass123!"
        
        # Test registration
        register_data = {
            "email": test_email,
            "password": test_password,
            "full_name": "Test User",
            "business_name": "Test Business"
        }
        
        response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            register_data
        )
        
        if response and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            print(f"   Token obtained: {self.token[:20]}...")
        else:
            print("❌ Failed to get token from registration")
            return False

        # Test login with same credentials
        login_data = {
            "email": test_email,
            "password": test_password
        }
        
        login_response = self.run_test(
            "User Login",
            "POST", 
            "auth/login",
            200,
            login_data
        )
        
        # Test get current user
        self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        
        return True

    def test_payment_flow(self):
        """Test payment creation and completion"""
        print("\n💳 Testing Payment Flow...")
        
        # Create payment
        payment_data = {
            "amount": 99.99,
            "currency": "USD",
            "description": "Test payment",
            "customer_email": "customer@test.com"
        }
        
        payment_response = self.run_test(
            "Create Payment",
            "POST",
            "payments/create",
            200,
            payment_data
        )
        
        if not payment_response or 'id' not in payment_response:
            print("❌ Failed to create payment")
            return None
            
        payment_id = payment_response['id']
        print(f"   Payment created: {payment_id}")
        
        # Get payment by ID
        self.run_test(
            "Get Payment by ID",
            "GET",
            f"payments/{payment_id}",
            200
        )
        
        # Get all payments
        self.run_test(
            "Get All Payments",
            "GET",
            "payments",
            200
        )
        
        # Complete payment
        complete_response = self.run_test(
            "Complete Payment",
            "POST",
            f"payments/{payment_id}/complete",
            200
        )
        
        return payment_id

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        print("\n📊 Testing Dashboard Stats...")
        
        self.run_test(
            "Get Dashboard Stats",
            "GET",
            "dashboard/stats",
            200
        )

    def test_transactions(self):
        """Test transactions endpoint"""
        print("\n📋 Testing Transactions...")
        
        self.run_test(
            "Get Transactions",
            "GET",
            "transactions",
            200
        )

    def test_merchant_profile(self):
        """Test merchant profile endpoints"""
        print("\n👤 Testing Merchant Profile...")
        
        # Get profile
        self.run_test(
            "Get Merchant Profile",
            "GET",
            "merchant/profile",
            200
        )
        
        # Update profile
        update_data = {
            "business_name": "Updated Test Business",
            "full_name": "Updated Test User"
        }
        
        self.run_test(
            "Update Merchant Profile",
            "PUT",
            "merchant/profile",
            200,
            update_data
        )
        
        # Get balance
        self.run_test(
            "Get Merchant Balance",
            "GET",
            "merchant/balance",
            200
        )

    def test_api_keys(self):
        """Test API keys management"""
        print("\n🔑 Testing API Keys...")
        
        # Get API keys
        self.run_test(
            "Get API Keys",
            "GET",
            "apikeys",
            200
        )
        
        # Create API key
        key_data = {
            "name": "Test API Key"
        }
        
        key_response = self.run_test(
            "Create API Key",
            "POST",
            "apikeys/create",
            200,
            key_data
        )
        
        if key_response and 'id' in key_response:
            key_id = key_response['id']
            
            # Delete API key
            self.run_test(
                "Delete API Key",
                "DELETE",
                f"apikeys/{key_id}",
                200
            )

    def test_webhooks(self):
        """Test webhooks management"""
        print("\n🪝 Testing Webhooks...")
        
        # Get webhooks
        self.run_test(
            "Get Webhooks",
            "GET",
            "webhooks",
            200
        )
        
        # Create webhook
        webhook_data = {
            "url": "https://example.com/webhook",
            "events": ["payment.completed", "payment.failed"]
        }
        
        webhook_response = self.run_test(
            "Create Webhook",
            "POST",
            "webhooks/create",
            200,
            webhook_data
        )
        
        if webhook_response and 'id' in webhook_response:
            webhook_id = webhook_response['id']
            
            # Delete webhook
            self.run_test(
                "Delete Webhook",
                "DELETE",
                f"webhooks/{webhook_id}",
                200
            )
        
        # Test webhook
        self.run_test(
            "Test Webhook",
            "POST",
            "webhooks/test",
            200
        )

    def test_notifications(self):
        """Test notifications"""
        print("\n🔔 Testing Notifications...")
        
        # Get notifications
        notifications_response = self.run_test(
            "Get Notifications",
            "GET",
            "notifications",
            200
        )
        
        if notifications_response and len(notifications_response) > 0:
            notification_id = notifications_response[0]['id']
            
            # Mark notification as read
            self.run_test(
                "Mark Notification Read",
                "PUT",
                f"notifications/{notification_id}/read",
                200
            )
        
        # Mark all notifications as read
        self.run_test(
            "Mark All Notifications Read",
            "PUT",
            "notifications/read-all",
            200
        )

    def test_payouts(self):
        """Test payouts (requires balance)"""
        print("\n💰 Testing Payouts...")
        
        # Get payouts
        self.run_test(
            "Get Payouts",
            "GET",
            "merchant/payouts",
            200
        )
        
        # Try to create payout (might fail due to insufficient balance)
        payout_data = {
            "amount": 10.00,
            "bank_account": "1234567890"
        }
        
        # This might fail with insufficient balance, which is expected
        payout_response = self.run_test(
            "Create Payout (may fail - insufficient balance)",
            "POST",
            "merchant/payout",
            400,  # Expecting 400 due to insufficient balance
            payout_data
        )

    def test_status_endpoints(self):
        """Test status check endpoints"""
        print("\n🏥 Testing Status Endpoints...")
        
        # Test root endpoint
        self.run_test(
            "API Root",
            "GET",
            "",
            200
        )
        
        # Create status check
        status_data = {
            "client_name": "test_client"
        }
        
        self.run_test(
            "Create Status Check",
            "POST",
            "status",
            200,
            status_data
        )
        
        # Get status checks
        self.run_test(
            "Get Status Checks",
            "GET",
            "status",
            200
        )

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting WillPay API Tests...")
        print(f"Testing against: {self.base_url}")
        
        # Test authentication first
        if not self.test_auth_flow():
            print("❌ Authentication failed - stopping tests")
            return False
        
        # Test all other endpoints
        self.test_payment_flow()
        self.test_dashboard_stats()
        self.test_transactions()
        self.test_merchant_profile()
        self.test_api_keys()
        self.test_webhooks()
        self.test_notifications()
        self.test_payouts()
        self.test_status_endpoints()
        
        # Print summary
        print(f"\n📊 Test Summary:")
        print(f"Tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = WillPayAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/test_reports/backend_test_results.json', 'w') as f:
        json.dump({
            'summary': {
                'tests_run': tester.tests_run,
                'tests_passed': tester.tests_passed,
                'success_rate': (tester.tests_passed/tester.tests_run)*100 if tester.tests_run > 0 else 0,
                'timestamp': datetime.now().isoformat()
            },
            'results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())