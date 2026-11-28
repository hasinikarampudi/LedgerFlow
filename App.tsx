/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { Expense, NavTab } from './types/expense';
import { useLedgerStore } from './hooks/useLedgerStore';
import { getMonthKey, getTodayISO } from './utils/formatters';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { AddExpenseView, ExpenseForm } from './components/ExpenseFormView';
import { TransactionsView } from './components/TransactionsView';
import { CategoriesView } from './components/CategoriesView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { ToastContainer } from './components/ToastContainer';

export default function App() {
  const {
    expenses,
    categories,
    settings,
    toasts,
    addToast,
    dismissToast,
    addExpense,
    updateExpense,
    deleteExpense,
    addCategory,
    updateCategory,
    deleteCategory,
    updateSettings,
    resetSampleData,
    clearAllExpenses,
  } = useLedgerStore();

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const currentMonthTotal = useMemo(() => {
    const currentMonthKey = getMonthKey(getTodayISO());
    return expenses
      .filter((e) => getMonthKey(e.date) === currentMonthKey)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const handleValidationError = (message: string) => {
    addToast({
      type: 'error',
      title: 'Validation Error',
      message,
    });
  };

  const handleAddExpenseSubmit = (data: Omit<Expense, 'id' | 'createdAt'>) => {
    addExpense(data);
    setActiveTab('dashboard');
  };

  const handleUpdateExpenseSubmit = (data: Omit<Expense, 'id' | 'createdAt'>) => {
    if (!editingExpense) return;
    updateExpense(editingExpense.id, data);
    setEditingExpense(null);
  };

  const handleExportSuccess = (count: number) => {
    addToast({
      type: 'success',
      title: 'CSV report downloaded',
      message: `Exported ${count} ${count === 1 ? 'transaction' : 'transactions'} to CSV.`,
    });
  };

  return (
    <div className="min-h-screen flex bg-slate-50/70 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onNavigate={setActiveTab}
        businessName={settings.businessName}
        monthlyTotal={currentMonthTotal}
        currency={settings.currency}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          businessName={settings.businessName}
          currency={settings.currency}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onAddExpense={() => setActiveTab('add-expense')}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              expenses={expenses}
              categories={categories}
              settings={settings}
              onNavigate={setActiveTab}
              onEditExpense={setEditingExpense}
            />
          )}

          {activeTab === 'add-expense' && (
            <AddExpenseView
              categories={categories}
              currency={settings.currency}
              onSave={handleAddExpenseSubmit}
              onCancel={() => setActiveTab('dashboard')}
              onValidationError={handleValidationError}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView
              expenses={expenses}
              categories={categories}
              settings={settings}
              onEditExpense={setEditingExpense}
              onDeleteExpense={deleteExpense}
              onNavigateToAdd={() => setActiveTab('add-expense')}
            />
          )}

          {activeTab === 'categories' && (
            <CategoriesView
              categories={categories}
              expenses={expenses}
              settings={settings}
              onAddCategory={addCategory}
              onUpdateCategory={updateCategory}
              onDeleteCategory={deleteCategory}
              onValidationError={handleValidationError}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              expenses={expenses}
              categories={categories}
              settings={settings}
              onExportSuccess={handleExportSuccess}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={updateSettings}
              onResetSampleData={resetSampleData}
              onClearAllExpenses={clearAllExpenses}
              onValidationError={handleValidationError}
            />
          )}
        </main>
      </div>

      {/* Edit Expense Modal */}
      {editingExpense && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-expense-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setEditingExpense(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl p-6 sm:p-7">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-200">
              <div>
                <h2
                  id="edit-expense-modal-title"
                  className="font-display text-lg font-semibold text-slate-900"
                >
                  Edit Expense
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update transaction details and recalculate totals automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingExpense(null)}
                aria-label="Close edit expense modal"
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ExpenseForm
              categories={categories}
              currency={settings.currency}
              initialData={editingExpense}
              onSubmit={handleUpdateExpenseSubmit}
              onCancel={() => setEditingExpense(null)}
              onValidationError={handleValidationError}
              submitLabel="Update Expense"
            />
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
