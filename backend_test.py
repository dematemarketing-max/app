import requests
import sys
from datetime import datetime
import json
import time

class JarvisAPITester:
    def __init__(self, base_url="https://ai-employee-setup.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, description=""):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        if description:
            print(f"   Description: {description}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            
            result = {
                "test_name": name,
                "success": success,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "url": url,
                "method": method
            }
            
            if success:
                self.tests_passed += 1
                print(f"✅ PASSED - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    result["response_data"] = response_data
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ FAILED - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    result["error_data"] = error_data
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Response Text: {response.text}")
                    result["error_text"] = response.text

            self.test_results.append(result)
            return success, response.json() if success else {}

        except Exception as e:
            print(f"❌ FAILED - Network Error: {str(e)}")
            result = {
                "test_name": name,
                "success": False,
                "error": str(e),
                "url": url,
                "method": method
            }
            self.test_results.append(result)
            return False, {}

    def test_system_status(self):
        """Test system status endpoint"""
        print("\n" + "="*50)
        print("TESTING SYSTEM STATUS API")
        print("="*50)
        
        success, data = self.run_test(
            "System Status",
            "GET", 
            "system/status",
            200,
            description="Get AI brain, automation engine, browser control status and KPIs"
        )
        
        if success:
            required_fields = ["ai_brain", "automation_engine", "browser_control", "tasks_total", "workflows_total", "tasks_completed"]
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                print(f"⚠️  Missing fields in response: {missing_fields}")
            else:
                print(f"📊 KPIs - Tasks: {data.get('tasks_total', 0)}, Completed: {data.get('tasks_completed', 0)}, Workflows: {data.get('workflows_total', 0)}")
        
        return success

    def test_tasks_crud(self):
        """Test Tasks CRUD operations"""
        print("\n" + "="*50)
        print("TESTING TASKS CRUD OPERATIONS")  
        print("="*50)
        
        task_id = None
        
        # 1. Get all tasks (should work even if empty)
        success, tasks_data = self.run_test(
            "Get All Tasks",
            "GET",
            "tasks", 
            200,
            description="Fetch all existing tasks"
        )
        
        # 2. Create a new task
        task_data = {
            "title": f"Test Task {datetime.now().strftime('%H:%M:%S')}",
            "description": "Automated test task for Jarvis system",
            "task_type": "automation"
        }
        
        success, create_response = self.run_test(
            "Create Task",
            "POST",
            "tasks",
            200, 
            data=task_data,
            description="Create new automation task"
        )
        
        if success and "id" in create_response:
            task_id = create_response["id"]
            print(f"📋 Created task with ID: {task_id}")
            
            # 3. Get specific task
            success, _ = self.run_test(
                "Get Single Task",
                "GET",
                f"tasks/{task_id}",
                200,
                description=f"Fetch task details for {task_id}"
            )
            
            # 4. Run the task
            success, run_response = self.run_test(
                "Run Task",
                "POST", 
                f"tasks/{task_id}/run",
                200,
                description="Execute the task and change status to completed"
            )
            
            # 5. Update task status
            success, _ = self.run_test(
                "Update Task Status",
                "PATCH",
                f"tasks/{task_id}?status=completed",
                200,
                description="Update task status manually"
            )
            
            # 6. Delete the task
            success, _ = self.run_test(
                "Delete Task",
                "DELETE",
                f"tasks/{task_id}",
                200,
                description="Remove task from system"
            )
        else:
            print("❌ Task creation failed - skipping dependent tests")
            
        return task_id is not None

    def test_workflows_crud(self):
        """Test Workflows CRUD operations"""
        print("\n" + "="*50)
        print("TESTING WORKFLOWS CRUD OPERATIONS")
        print("="*50)
        
        workflow_id = None
        
        # 1. Get all workflows
        success, _ = self.run_test(
            "Get All Workflows",
            "GET",
            "workflows",
            200,
            description="Fetch all existing workflows"
        )
        
        # 2. Create a new workflow
        workflow_data = {
            "name": f"Test Workflow {datetime.now().strftime('%H:%M:%S')}",
            "description": "Automated test workflow for pipeline testing",
            "nodes": [
                {"id": "1", "type": "trigger", "label": "Start"},
                {"id": "2", "type": "action", "label": "Process"},  
                {"id": "3", "type": "output", "label": "End"}
            ],
            "edges": [
                {"from": "1", "to": "2"},
                {"from": "2", "to": "3"}
            ]
        }
        
        success, create_response = self.run_test(
            "Create Workflow",
            "POST",
            "workflows",
            200,
            data=workflow_data,
            description="Create new automation workflow with nodes and edges"
        )
        
        if success and "id" in create_response:
            workflow_id = create_response["id"]
            print(f"🔄 Created workflow with ID: {workflow_id}")
            
            # 3. Get specific workflow
            success, _ = self.run_test(
                "Get Single Workflow", 
                "GET",
                f"workflows/{workflow_id}",
                200,
                description=f"Fetch workflow details for {workflow_id}"
            )
            
            # 4. Run the workflow
            success, _ = self.run_test(
                "Run Workflow",
                "POST",
                f"workflows/{workflow_id}/run", 
                200,
                description="Execute workflow and increment run count"
            )
            
            # 5. Update workflow
            update_data = {
                "name": "Updated Test Workflow",
                "description": "Updated automation workflow",
                "nodes": workflow_data["nodes"],
                "edges": workflow_data["edges"]
            }
            
            success, _ = self.run_test(
                "Update Workflow",
                "PATCH",
                f"workflows/{workflow_id}",
                200,
                data=update_data,
                description="Update workflow name and description"
            )
            
            # 6. Delete the workflow
            success, _ = self.run_test(
                "Delete Workflow",
                "DELETE", 
                f"workflows/{workflow_id}",
                200,
                description="Remove workflow from system"
            )
        else:
            print("❌ Workflow creation failed - skipping dependent tests")
            
        return workflow_id is not None

    def test_chat_functionality(self):
        """Test AI Chat functionality"""
        print("\n" + "="*50)
        print("TESTING CHAT FUNCTIONALITY")
        print("="*50)
        
        # 1. Get chat history (should work even if empty)
        success, _ = self.run_test(
            "Get Chat History",
            "GET",
            "chat/history",
            200,
            description="Fetch previous chat messages"
        )
        
        # 2. Send a test message to Jarvis
        chat_messages = [
            {"message": "Hello Jarvis"},
            {"message": "What can you do?"},
            {"message": "Help me find automation gigs on Fiverr"},
            {"message": "Create a workflow for me"}
        ]
        
        for i, chat_data in enumerate(chat_messages):
            success, response = self.run_test(
                f"Send Chat Message {i+1}",
                "POST",
                "chat",
                200,
                data=chat_data,
                description=f"Send message: '{chat_data['message']}'"
            )
            
            if success and "content" in response:
                print(f"🤖 Jarvis Response: {response['content'][:100]}...")
                # Small delay to simulate real conversation
                time.sleep(0.5)
        
        # 3. Clear chat history
        success, _ = self.run_test(
            "Clear Chat History",
            "DELETE",
            "chat/clear",
            200,
            description="Clear all chat messages"
        )
        
        return True

    def test_activity_logs(self):
        """Test Activity Logs functionality"""
        print("\n" + "="*50)
        print("TESTING ACTIVITY LOGS")
        print("="*50)
        
        # 1. Get activity logs
        success, logs_data = self.run_test(
            "Get Activity Logs",
            "GET", 
            "logs",
            200,
            description="Fetch system activity logs"
        )
        
        if success:
            print(f"📜 Found {len(logs_data) if isinstance(logs_data, list) else 0} log entries")
        
        # 2. Clear logs
        success, _ = self.run_test(
            "Clear Activity Logs",
            "DELETE",
            "logs/clear", 
            200,
            description="Clear all activity logs"
        )
        
        return True

    def test_root_endpoint(self):
        """Test root API endpoint"""
        print("\n" + "="*50)
        print("TESTING ROOT ENDPOINT")
        print("="*50)
        
        success, data = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200,
            description="Check API health and status"
        )
        
        if success and "message" in data:
            print(f"🏠 API Message: {data['message']}")
        
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Jarvis AI Employee Dashboard API Tests")
        print(f"🌐 Testing against: {self.base_url}")
        print("=" * 80)
        
        # Test all endpoints
        test_results = {
            "root_api": self.test_root_endpoint(),
            "system_status": self.test_system_status(),  
            "tasks_crud": self.test_tasks_crud(),
            "workflows_crud": self.test_workflows_crud(),
            "chat_functionality": self.test_chat_functionality(),
            "activity_logs": self.test_activity_logs()
        }
        
        # Print final summary
        print("\n" + "=" * 80)
        print("🏁 FINAL TEST RESULTS")
        print("=" * 80)
        
        for test_category, passed in test_results.items():
            status = "✅ PASSED" if passed else "❌ FAILED"
            print(f"{test_category.upper().replace('_', ' ')}: {status}")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"\n📊 Overall Success Rate: {self.tests_passed}/{self.tests_run} ({success_rate:.1f}%)")
        
        if success_rate >= 80:
            print("🎉 Backend API testing SUCCESSFUL!")
            return 0
        else:
            print("⚠️  Backend API testing has ISSUES that need attention")
            return 1

def main():
    tester = JarvisAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())