import { useState, useEffect, useRef } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import axios from "axios";
import { 
  Brain, 
  ListTodo, 
  Workflow, 
  MessageSquare, 
  ScrollText, 
  Settings,
  Send,
  Play,
  Trash2,
  Plus,
  Activity,
  Cpu,
  HardDrive,
  Globe,
  ChevronRight,
  Terminal,
  Zap,
  RefreshCw
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// ============ SIDEBAR ============
const Sidebar = () => {
  const location = useLocation();
  
  const navItems = [
    { path: "/", icon: Brain, label: "Dashboard" },
    { path: "/chat", icon: MessageSquare, label: "Chat" },
    { path: "/tasks", icon: ListTodo, label: "Tasks" },
    { path: "/workflows", icon: Workflow, label: "Workflows" },
    { path: "/logs", icon: ScrollText, label: "Logs" },
  ];

  return (
    <aside className="sidebar" data-testid="sidebar">
      <div className="sidebar-header">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center border border-cyan-500/30">
            <Brain className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold tracking-tight text-white">JARVIS</h1>
            <p className="text-[10px] font-mono text-muted-foreground tracking-widest">AI EMPLOYEE</p>
          </div>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            data-testid={`nav-${item.label.toLowerCase()}`}
          >
            <item.icon className="w-4 h-4" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <div className="status-dot status-online pulse-indicator"></div>
          <span>SYSTEM ONLINE</span>
        </div>
      </div>
    </aside>
  );
};

// ============ DASHBOARD ============
const Dashboard = () => {
  const [status, setStatus] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statusRes, tasksRes, logsRes] = await Promise.all([
          axios.get(`${API}/system/status`),
          axios.get(`${API}/tasks`),
          axios.get(`${API}/logs`)
        ]);
        setStatus(statusRes.data);
        setTasks(tasksRes.data.slice(0, 5));
        setLogs(logsRes.data.slice(0, 5));
      } catch (e) {
        console.error("Error fetching dashboard data:", e);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="page-container grid-bg" data-testid="dashboard-page">
      <header className="mb-8">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-white">Command Center</h1>
        <p className="text-sm text-muted-foreground font-mono mt-1">AI AUTOMATION DASHBOARD</p>
      </header>

      {/* System Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 stagger-children">
        <StatusCard 
          title="AI Brain" 
          status={status?.ai_brain || "offline"} 
          icon={Brain}
          testId="status-ai-brain"
        />
        <StatusCard 
          title="Automation Engine" 
          status={status?.automation_engine || "offline"} 
          icon={Zap}
          testId="status-automation"
        />
        <StatusCard 
          title="Browser Control" 
          status={status?.browser_control || "offline"} 
          icon={Globe}
          testId="status-browser"
        />
        <StatusCard 
          title="Uptime" 
          value={status?.uptime || "0%"} 
          icon={Activity}
          testId="status-uptime"
        />
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <KPICard 
          label="Total Tasks" 
          value={status?.tasks_total || 0} 
          icon={ListTodo}
          color="cyan"
          testId="kpi-total-tasks"
        />
        <KPICard 
          label="Completed" 
          value={status?.tasks_completed || 0} 
          icon={Activity}
          color="green"
          testId="kpi-completed"
        />
        <KPICard 
          label="Workflows" 
          value={status?.workflows_total || 0} 
          icon={Workflow}
          color="purple"
          testId="kpi-workflows"
        />
      </div>

      {/* System Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="jarvis-card">
          <div className="jarvis-card-header">
            <span className="jarvis-card-title">System Resources</span>
          </div>
          <div className="jarvis-card-content">
            <div className="space-y-4">
              <ResourceBar label="CPU" value={status?.cpu_usage || 0} testId="resource-cpu" />
              <ResourceBar label="Memory" value={status?.memory_usage || 0} testId="resource-memory" />
            </div>
          </div>
        </div>

        <div className="jarvis-card">
          <div className="jarvis-card-header">
            <span className="jarvis-card-title">Quick Actions</span>
          </div>
          <div className="jarvis-card-content">
            <div className="grid grid-cols-2 gap-3">
              <QuickActionBtn 
                icon={Plus} 
                label="New Task" 
                href="/tasks" 
                testId="quick-new-task"
              />
              <QuickActionBtn 
                icon={Workflow} 
                label="Create Workflow" 
                href="/workflows"
                testId="quick-new-workflow"
              />
              <QuickActionBtn 
                icon={MessageSquare} 
                label="Chat with AI" 
                href="/chat"
                testId="quick-chat"
              />
              <QuickActionBtn 
                icon={Terminal} 
                label="View Logs" 
                href="/logs"
                testId="quick-logs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="jarvis-card">
          <div className="jarvis-card-header">
            <span className="jarvis-card-title">Recent Tasks</span>
            <NavLink to="/tasks" className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
              View All <ChevronRight className="w-3 h-3" />
            </NavLink>
          </div>
          <div className="jarvis-card-content p-0">
            {tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground p-4 font-mono">No tasks yet. Create your first task!</p>
            ) : (
              <div className="divide-y divide-white/5">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-3 hover:bg-white/5" data-testid={`recent-task-${task.id}`}>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={task.status} />
                      <span className="text-sm text-foreground">{task.title}</span>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">{task.task_type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="jarvis-card">
          <div className="jarvis-card-header">
            <span className="jarvis-card-title">Activity Log</span>
            <NavLink to="/logs" className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
              View All <ChevronRight className="w-3 h-3" />
            </NavLink>
          </div>
          <div className="jarvis-card-content p-0 max-h-64 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-sm text-muted-foreground p-4 font-mono">No activity yet.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="log-entry" data-testid={`log-${log.id}`}>
                  <span className="log-timestamp">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className="log-action">{log.action}</span>
                  <span className="log-details">{log.details}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ CHAT PAGE ============
const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API}/chat/history`);
      setMessages(res.data);
    } catch (e) {
      console.error("Error fetching chat history:", e);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput("");
    setMessages(prev => [...prev, { id: Date.now(), role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const res = await axios.post(`${API}/chat`, { message: userMessage });
      setMessages(prev => [...prev, res.data]);
    } catch (e) {
      console.error("Error sending message:", e);
      setMessages(prev => [...prev, { id: Date.now(), role: "assistant", content: "Error: Unable to process request." }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    try {
      await axios.delete(`${API}/chat/clear`);
      setMessages([]);
    } catch (e) {
      console.error("Error clearing chat:", e);
    }
  };

  return (
    <div className="page-container" data-testid="chat-page">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white">AI Command Interface</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">INTERACT WITH JARVIS</p>
        </div>
        <button 
          onClick={clearChat}
          className="flex items-center gap-2 px-3 py-2 text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-red-400 border border-white/10 rounded hover:border-red-400/50 transition-colors"
          data-testid="clear-chat-btn"
        >
          <Trash2 className="w-3 h-3" />
          Clear
        </button>
      </header>

      <div className="jarvis-card chat-container">
        <div className="chat-messages" data-testid="chat-messages">
          {messages.length === 0 && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Brain className="w-16 h-16 mx-auto mb-4 text-cyan-400/30" />
                <p className="text-muted-foreground font-mono text-sm">Start a conversation with Jarvis</p>
                <p className="text-xs text-muted-foreground/60 mt-2">Try: "What can you do?" or "Help me find automation gigs"</p>
              </div>
            </div>
          )}
          {messages.map((msg, idx) => (
            <div 
              key={msg.id || idx} 
              className={`chat-message ${msg.role}`}
              data-testid={`chat-message-${msg.role}`}
            >
              {msg.content}
            </div>
          ))}
          {loading && (
            <div className="chat-message assistant" data-testid="chat-loading">
              <span className="cursor-blink">▊</span> Processing...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={sendMessage} className="chat-input-container">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter command or ask Jarvis..."
            className="chat-input"
            data-testid="chat-input"
          />
          <button 
            type="submit" 
            disabled={loading}
            className="px-4 py-2 bg-cyan-500 text-black font-mono text-sm uppercase tracking-wider rounded btn-glow disabled:opacity-50 flex items-center gap-2"
            data-testid="chat-send-btn"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

// ============ TASKS PAGE ============
const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", description: "", task_type: "automation" });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API}/tasks`);
      setTasks(res.data);
    } catch (e) {
      console.error("Error fetching tasks:", e);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    try {
      await axios.post(`${API}/tasks`, newTask);
      setNewTask({ title: "", description: "", task_type: "automation" });
      setShowForm(false);
      fetchTasks();
    } catch (e) {
      console.error("Error creating task:", e);
    }
  };

  const runTask = async (taskId) => {
    try {
      await axios.post(`${API}/tasks/${taskId}/run`);
      fetchTasks();
    } catch (e) {
      console.error("Error running task:", e);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`${API}/tasks/${taskId}`);
      fetchTasks();
    } catch (e) {
      console.error("Error deleting task:", e);
    }
  };

  return (
    <div className="page-container grid-bg" data-testid="tasks-page">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white">Task Manager</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">AUTOMATION QUEUE</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-500 text-black font-mono text-sm uppercase tracking-wider rounded btn-glow"
          data-testid="create-task-btn"
        >
          <Plus className="w-4 h-4" />
          New Task
        </button>
      </header>

      {showForm && (
        <div className="jarvis-card mb-6 animate-fadeIn" data-testid="task-form">
          <div className="jarvis-card-header">
            <span className="jarvis-card-title">Create New Task</span>
          </div>
          <form onSubmit={createTask} className="jarvis-card-content">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="Task title..."
                className="chat-input"
                data-testid="task-title-input"
              />
              <select
                value={newTask.task_type}
                onChange={(e) => setNewTask({ ...newTask, task_type: e.target.value })}
                className="chat-input"
                data-testid="task-type-select"
              >
                <option value="automation">Automation</option>
                <option value="research">Research</option>
                <option value="scraping">Web Scraping</option>
                <option value="workflow">Workflow</option>
              </select>
            </div>
            <textarea
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              placeholder="Task description..."
              className="chat-input w-full h-24 mb-4 resize-none"
              data-testid="task-desc-input"
            />
            <div className="flex justify-end gap-3">
              <button 
                type="button" 
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-muted-foreground font-mono text-sm uppercase tracking-wider border border-white/10 rounded hover:border-white/30"
                data-testid="task-cancel-btn"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-cyan-500 text-black font-mono text-sm uppercase tracking-wider rounded btn-glow"
                data-testid="task-submit-btn"
              >
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3 stagger-children">
        {tasks.length === 0 ? (
          <div className="jarvis-card">
            <div className="jarvis-card-content text-center py-12">
              <ListTodo className="w-12 h-12 mx-auto mb-4 text-cyan-400/30" />
              <p className="text-muted-foreground font-mono">No tasks yet. Create your first automation task!</p>
            </div>
          </div>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className="task-item" data-testid={`task-item-${task.id}`}>
              <StatusBadge status={task.status} />
              <div className="flex-1">
                <h3 className="text-white font-medium">{task.title}</h3>
                <p className="text-xs text-muted-foreground font-mono mt-1">
                  {task.task_type.toUpperCase()} · {new Date(task.created_at).toLocaleDateString()}
                </p>
                {task.result && (
                  <p className="text-xs text-green-400 font-mono mt-2">{task.result}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {task.status !== "completed" && task.status !== "running" && (
                  <button 
                    onClick={() => runTask(task.id)}
                    className="p-2 text-cyan-400 hover:bg-cyan-400/10 rounded transition-colors"
                    title="Run Task"
                    data-testid={`run-task-${task.id}`}
                  >
                    <Play className="w-4 h-4" />
                  </button>
                )}
                {task.status === "running" && (
                  <RefreshCw className="w-4 h-4 text-yellow-400 animate-spin" />
                )}
                <button 
                  onClick={() => deleteTask(task.id)}
                  className="p-2 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"
                  title="Delete Task"
                  data-testid={`delete-task-${task.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ============ WORKFLOWS PAGE ============
const WorkflowsPage = () => {
  const [workflows, setWorkflows] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newWorkflow, setNewWorkflow] = useState({ name: "", description: "" });

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const res = await axios.get(`${API}/workflows`);
      setWorkflows(res.data);
    } catch (e) {
      console.error("Error fetching workflows:", e);
    }
  };

  const createWorkflow = async (e) => {
    e.preventDefault();
    if (!newWorkflow.name.trim()) return;

    try {
      await axios.post(`${API}/workflows`, {
        ...newWorkflow,
        nodes: [
          { id: "1", type: "trigger", label: "Start" },
          { id: "2", type: "action", label: "Process" },
          { id: "3", type: "output", label: "End" }
        ],
        edges: [
          { from: "1", to: "2" },
          { from: "2", to: "3" }
        ]
      });
      setNewWorkflow({ name: "", description: "" });
      setShowForm(false);
      fetchWorkflows();
    } catch (e) {
      console.error("Error creating workflow:", e);
    }
  };

  const runWorkflow = async (workflowId) => {
    try {
      await axios.post(`${API}/workflows/${workflowId}/run`);
      fetchWorkflows();
    } catch (e) {
      console.error("Error running workflow:", e);
    }
  };

  const deleteWorkflow = async (workflowId) => {
    try {
      await axios.delete(`${API}/workflows/${workflowId}`);
      fetchWorkflows();
    } catch (e) {
      console.error("Error deleting workflow:", e);
    }
  };

  return (
    <div className="page-container grid-bg" data-testid="workflows-page">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white">Workflow Builder</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">AUTOMATION PIPELINES</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white font-mono text-sm uppercase tracking-wider rounded glow-purple"
          data-testid="create-workflow-btn"
        >
          <Plus className="w-4 h-4" />
          New Workflow
        </button>
      </header>

      {showForm && (
        <div className="jarvis-card mb-6 animate-fadeIn" data-testid="workflow-form">
          <div className="jarvis-card-header">
            <span className="jarvis-card-title">Create New Workflow</span>
          </div>
          <form onSubmit={createWorkflow} className="jarvis-card-content">
            <input
              type="text"
              value={newWorkflow.name}
              onChange={(e) => setNewWorkflow({ ...newWorkflow, name: e.target.value })}
              placeholder="Workflow name..."
              className="chat-input w-full mb-4"
              data-testid="workflow-name-input"
            />
            <textarea
              value={newWorkflow.description}
              onChange={(e) => setNewWorkflow({ ...newWorkflow, description: e.target.value })}
              placeholder="Workflow description..."
              className="chat-input w-full h-24 mb-4 resize-none"
              data-testid="workflow-desc-input"
            />
            <div className="flex justify-end gap-3">
              <button 
                type="button" 
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-muted-foreground font-mono text-sm uppercase tracking-wider border border-white/10 rounded hover:border-white/30"
                data-testid="workflow-cancel-btn"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-purple-500 text-white font-mono text-sm uppercase tracking-wider rounded glow-purple"
                data-testid="workflow-submit-btn"
              >
                Create Workflow
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
        {workflows.length === 0 ? (
          <div className="jarvis-card col-span-full">
            <div className="jarvis-card-content text-center py-12">
              <Workflow className="w-12 h-12 mx-auto mb-4 text-purple-400/30" />
              <p className="text-muted-foreground font-mono">No workflows yet. Create your first automation pipeline!</p>
            </div>
          </div>
        ) : (
          workflows.map((workflow) => (
            <div key={workflow.id} className="jarvis-card hover:border-purple-500/50 transition-colors" data-testid={`workflow-card-${workflow.id}`}>
              <div className="jarvis-card-header">
                <span className="jarvis-card-title text-purple-400">{workflow.name}</span>
                <StatusBadge status={workflow.status} />
              </div>
              <div className="jarvis-card-content">
                <p className="text-sm text-muted-foreground mb-4">{workflow.description || "No description"}</p>
                
                {/* Simple workflow visualization */}
                <div className="flex items-center justify-center gap-2 py-4 mb-4 bg-black/30 rounded">
                  {workflow.nodes?.slice(0, 3).map((node, idx) => (
                    <div key={node.id} className="flex items-center gap-2">
                      <div className="workflow-node text-xs text-center py-2 px-3">
                        {node.label}
                      </div>
                      {idx < 2 && <ChevronRight className="w-4 h-4 text-purple-400" />}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                  <span>Runs: {workflow.run_count}</span>
                  <span>{workflow.last_run ? `Last: ${new Date(workflow.last_run).toLocaleDateString()}` : "Never run"}</span>
                </div>

                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/5">
                  <button 
                    onClick={() => runWorkflow(workflow.id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 text-purple-400 hover:bg-purple-400/10 rounded transition-colors font-mono text-xs uppercase"
                    data-testid={`run-workflow-${workflow.id}`}
                  >
                    <Play className="w-3 h-3" />
                    Run
                  </button>
                  <button 
                    onClick={() => deleteWorkflow(workflow.id)}
                    className="p-2 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"
                    data-testid={`delete-workflow-${workflow.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ============ LOGS PAGE ============
const LogsPage = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get(`${API}/logs`);
      setLogs(res.data);
    } catch (e) {
      console.error("Error fetching logs:", e);
    }
  };

  const clearLogs = async () => {
    try {
      await axios.delete(`${API}/logs/clear`);
      setLogs([]);
    } catch (e) {
      console.error("Error clearing logs:", e);
    }
  };

  return (
    <div className="page-container" data-testid="logs-page">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white">Activity Logs</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">SYSTEM HISTORY</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchLogs}
            className="flex items-center gap-2 px-3 py-2 text-xs font-mono uppercase tracking-wider text-cyan-400 border border-cyan-400/30 rounded hover:bg-cyan-400/10 transition-colors"
            data-testid="refresh-logs-btn"
          >
            <RefreshCw className="w-3 h-3" />
            Refresh
          </button>
          <button 
            onClick={clearLogs}
            className="flex items-center gap-2 px-3 py-2 text-xs font-mono uppercase tracking-wider text-muted-foreground border border-white/10 rounded hover:border-red-400/50 hover:text-red-400 transition-colors"
            data-testid="clear-logs-btn"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        </div>
      </header>

      <div className="jarvis-card scanlines">
        <div className="jarvis-card-header">
          <span className="jarvis-card-title">Terminal Output</span>
          <span className="text-xs font-mono text-muted-foreground">{logs.length} entries</span>
        </div>
        <div className="max-h-[600px] overflow-y-auto" data-testid="logs-container">
          {logs.length === 0 ? (
            <div className="p-8 text-center">
              <Terminal className="w-12 h-12 mx-auto mb-4 text-cyan-400/30" />
              <p className="text-muted-foreground font-mono">No activity logs yet.</p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="log-entry" data-testid={`log-entry-${log.id}`}>
                <span className="log-timestamp">{new Date(log.timestamp).toLocaleString()}</span>
                <span className={`log-action ${log.status === 'success' ? 'text-green-400' : log.status === 'error' ? 'text-red-400' : ''}`}>
                  [{log.action}]
                </span>
                <span className="log-details">{log.details}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ============ HELPER COMPONENTS ============
const StatusCard = ({ title, status, value, icon: Icon, testId }) => (
  <div className="jarvis-card" data-testid={testId}>
    <div className="jarvis-card-content flex items-center justify-between">
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">{title}</p>
        {value ? (
          <p className="font-heading text-xl font-bold text-white">{value}</p>
        ) : (
          <div className="flex items-center gap-2">
            <div className={`status-dot ${status === 'online' || status === 'ready' ? 'status-online' : 'status-offline'} pulse-indicator`}></div>
            <span className="text-sm font-mono text-white uppercase">{status}</span>
          </div>
        )}
      </div>
      <div className="w-10 h-10 rounded bg-cyan-500/10 flex items-center justify-center">
        <Icon className="w-5 h-5 text-cyan-400" />
      </div>
    </div>
  </div>
);

const KPICard = ({ label, value, icon: Icon, color, testId }) => {
  const colorClasses = {
    cyan: "text-cyan-400 bg-cyan-500/10",
    green: "text-green-400 bg-green-500/10",
    purple: "text-purple-400 bg-purple-500/10"
  };

  return (
    <div className="jarvis-card" data-testid={testId}>
      <div className="jarvis-card-content">
        <div className="flex items-start justify-between">
          <div>
            <p className="kpi-value">{value}</p>
            <p className="kpi-label">{label}</p>
          </div>
          <div className={`w-10 h-10 rounded flex items-center justify-center ${colorClasses[color]}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
};

const ResourceBar = ({ label, value, testId }) => (
  <div data-testid={testId}>
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{label}</span>
      <span className="text-xs font-mono text-white">{value}%</span>
    </div>
    <div className="h-2 bg-muted rounded-full overflow-hidden">
      <div 
        className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 transition-all duration-500"
        style={{ width: `${value}%` }}
      />
    </div>
  </div>
);

const QuickActionBtn = ({ icon: Icon, label, href, testId }) => (
  <NavLink 
    to={href}
    className="flex items-center gap-2 p-3 rounded border border-white/5 hover:border-cyan-500/30 hover:bg-cyan-500/5 transition-colors group"
    data-testid={testId}
  >
    <Icon className="w-4 h-4 text-muted-foreground group-hover:text-cyan-400 transition-colors" />
    <span className="text-xs font-mono text-muted-foreground group-hover:text-white transition-colors">{label}</span>
  </NavLink>
);

const StatusBadge = ({ status }) => {
  const statusStyles = {
    pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    running: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
    completed: "bg-green-500/10 text-green-400 border-green-500/30",
    failed: "bg-red-500/10 text-red-400 border-red-500/30",
    draft: "bg-gray-500/10 text-gray-400 border-gray-500/30",
    active: "bg-green-500/10 text-green-400 border-green-500/30",
    paused: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30"
  };

  return (
    <span className={`px-2 py-1 text-[10px] font-mono uppercase tracking-wider rounded border ${statusStyles[status] || statusStyles.pending}`}>
      {status}
    </span>
  );
};

// ============ MAIN APP ============
function App() {
  return (
    <div className="app-container">
      <BrowserRouter>
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/workflows" element={<WorkflowsPage />} />
            <Route path="/logs" element={<LogsPage />} />
          </Routes>
        </main>
      </BrowserRouter>
    </div>
  );
}

export default App;
