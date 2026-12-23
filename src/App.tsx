import { useEffect, useState } from 'react';
import type {
  Expense,
  ExpenseStatus,
  Inquiry,
  InquiryStatus,
  Invoice,
  InvoiceStatus,
  OrderStatus,
  PageId,
  PortalState,
  PurchaseOrder,
  TaskItem,
  TaskStatus,
  WorkLog,
} from './types';
import { INITIAL_PORTAL_STATE } from './data/initialData';
import { Layout } from './components/Layout';
import { DashboardView } from './components/views/DashboardView';
import { ExpensesView } from './components/views/ExpensesView';
import { InvoicesView } from './components/views/InvoicesView';
import { TasksView } from './components/views/TasksView';
import { CrmView } from './components/views/CrmView';
import { InventoryView } from './components/views/InventoryView';
import { ArchitectureView } from './components/views/ArchitectureView';
import { SpecView } from './components/views/SpecView';

const STORAGE_KEY = 'yorozu_labo_portal_state_v1';
const TECH_GUIDE_KEY = 'yorozu_labo_tech_guide_v1';

function loadInitialState(): PortalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PortalState;
    }
  } catch {
    // ignore corrupted local storage
  }
  return INITIAL_PORTAL_STATE;
}

export function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [state, setState] = useState<PortalState>(loadInitialState);
  const [techGuideEnabled, setTechGuideEnabled] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(TECH_GUIDE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota error
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TECH_GUIDE_KEY, String(techGuideEnabled));
    } catch {
      // ignore
    }
  }, [techGuideEnabled]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleResetData = () => {
    setState(INITIAL_PORTAL_STATE);
    window.localStorage.removeItem(STORAGE_KEY);
    showToast('サンプルデータを初期状態に戻しました');
  };

  // Expenses handlers
  const handleAddExpense = (expense: Omit<Expense, 'id'>) => {
    setState((prev) => ({
      ...prev,
      expenses: [{ ...expense, id: `exp-${Date.now()}` }, ...prev.expenses],
    }));
    showToast('経費申請を登録しました');
  };

  const handleUpdateExpenseStatus = (id: string, status: ExpenseStatus) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, status } : e)),
    }));
    showToast(`ステータスを「${status}」に変更しました`);
  };

  // Invoices handlers
  const handleAddInvoice = (invoice: Omit<Invoice, 'id'>) => {
    setState((prev) => ({
      ...prev,
      invoices: [{ ...invoice, id: `inv-${Date.now()}` }, ...prev.invoices],
    }));
    showToast(`${invoice.docType}（${invoice.docNumber}）を作成しました`);
  };

  const handleUpdateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) => (i.id === id ? { ...i, status } : i)),
    }));
    showToast(`入金ステータスを「${status}」に更新しました`);
  };

  // Tasks & WorkLogs handlers
  const handleAddWorkLog = (log: Omit<WorkLog, 'id'>) => {
    setState((prev) => ({
      ...prev,
      workLogs: [{ ...log, id: `wl-${Date.now()}` }, ...prev.workLogs],
    }));
    showToast('作業ログを自動記録しました');
  };

  const handleAddTask = (task: Omit<TaskItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id: `tsk-${Date.now()}` }, ...prev.tasks],
    }));
    showToast('新しいタスクを追加しました');
  };

  const handleUpdateTaskStatus = (id: string, status: TaskStatus) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    }));
  };

  // CRM handlers
  const handleAddInquiry = (inquiry: Omit<Inquiry, 'id'>) => {
    setState((prev) => ({
      ...prev,
      inquiries: [{ ...inquiry, id: `inq-${Date.now()}` }, ...prev.inquiries],
    }));
    showToast('顧客対応履歴に登録しました');
  };

  const handleUpdateInquiryStatus = (id: string, status: InquiryStatus) => {
    setState((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((i) => (i.id === id ? { ...i, status } : i)),
    }));
  };

  const handleSaveInquiryDraft = (id: string, draft: string) => {
    setState((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((i) =>
        i.id === id ? { ...i, replyDraft: draft } : i,
      ),
    }));
    showToast('返信メール下書きを自動生成しました');
  };

  // Inventory handlers
  const handleRequestOrder = (order: Omit<PurchaseOrder, 'id'>) => {
    setState((prev) => ({
      ...prev,
      orders: [{ ...order, id: `ord-${Date.now()}` }, ...prev.orders],
    }));
    showToast(`「${order.itemName}」の発注リクエストを送信しました`);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      const nextInventory =
        status === '納品済' && target && target.status !== '納品済'
          ? prev.inventory.map((item) =>
              item.id === target.itemId
                ? { ...item, currentStock: item.currentStock + target.quantity }
                : item,
            )
          : prev.inventory;

      return {
        ...prev,
        inventory: nextInventory,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, status } : o,
        ),
      };
    });
    showToast(
      status === '納品済'
        ? '納品完了を記録し、在庫数を補充しました'
        : `発注ステータスを「${status}」に更新しました`,
    );
  };

  const counts = {
    pendingExpenses: state.expenses.filter((e) => e.status === '未承認').length,
    overdueInvoices: state.invoices.filter((i) => i.status === '期限超過').length,
    openInquiries: state.inquiries.filter((i) => i.status === '未対応').length,
    lowStockItems: state.inventory.filter((i) => i.currentStock < i.threshold)
      .length,
  };

  return (
    <Layout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
      techGuideEnabled={techGuideEnabled}
      onToggleTechGuide={() => setTechGuideEnabled((v) => !v)}
      onResetData={handleResetData}
      counts={counts}
    >
      {currentPage === 'dashboard' && (
        <DashboardView
          state={state}
          techGuideEnabled={techGuideEnabled}
          onNavigate={setCurrentPage}
        />
      )}
      {currentPage === 'expenses' && (
        <ExpensesView
          expenses={state.expenses}
          techGuideEnabled={techGuideEnabled}
          onAddExpense={handleAddExpense}
          onUpdateStatus={handleUpdateExpenseStatus}
        />
      )}
      {currentPage === 'invoices' && (
        <InvoicesView
          invoices={state.invoices}
          techGuideEnabled={techGuideEnabled}
          onAddInvoice={handleAddInvoice}
          onUpdateStatus={handleUpdateInvoiceStatus}
        />
      )}
      {currentPage === 'tasks' && (
        <TasksView
          tasks={state.tasks}
          workLogs={state.workLogs}
          techGuideEnabled={techGuideEnabled}
          onAddLog={handleAddWorkLog}
          onAddTask={handleAddTask}
          onUpdateTaskStatus={handleUpdateTaskStatus}
        />
      )}
      {currentPage === 'crm' && (
        <CrmView
          inquiries={state.inquiries}
          techGuideEnabled={techGuideEnabled}
          onAddInquiry={handleAddInquiry}
          onUpdateStatus={handleUpdateInquiryStatus}
          onSaveDraft={handleSaveInquiryDraft}
        />
      )}
      {currentPage === 'inventory' && (
        <InventoryView
          inventory={state.inventory}
          orders={state.orders}
          techGuideEnabled={techGuideEnabled}
          onRequestOrder={handleRequestOrder}
          onUpdateOrderStatus={handleUpdateOrderStatus}
        />
      )}
      {currentPage === 'architecture' && <ArchitectureView />}
      {currentPage === 'spec' && <SpecView />}

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg animate-fade-in">
          {toast}
        </div>
      )}
    </Layout>
  );
}

export default App;
